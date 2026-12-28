/** Runs a small, fixed part of Arduino code so the learner's own lines can be checked by what they do.
 *  It reads the text itself and never uses eval, so a typing mistake can't break the page. */

export class CodeError extends Error { constructor(readonly line: number, message: string) { super(message); } }
export interface Pass { analog?: Readonly<Record<string, number>>; digital?: Readonly<Record<string, number>> }
export type Run = { ok: true; warning?: { line: number; message: string }; trace: Record<string, number>[]; pins: Record<string, number>[] } | { ok: false; line: number; message: string };

interface Token { kind: 'name' | 'number' | 'text' | 'mark' | 'end'; text: string; line: number }
type Expr =
  | { t: 'num'; v: number } | { t: 'name'; name: string; line: number } | { t: 'not' | 'minus'; a: Expr }
  | { t: 'two'; op: string; a: Expr; b: Expr; line: number } | { t: 'call'; name: string; args: Expr[]; line: number };
type Stmt =
  | { t: 'make'; name: string; value?: Expr; fixed: boolean; line: number }
  | { t: 'set'; name: string; op: string; value: Expr; line: number }
  | { t: 'if'; test: Expr; yes: Stmt[]; no?: Stmt[] } | { t: 'block'; body: Stmt[] }
  | { t: 'call'; call: Expr } | { t: 'return' };

const types = new Set(['int', 'bool', 'boolean', 'byte', 'long', 'const', 'unsigned']);
const fixedNames: Record<string, number> = { HIGH: 1, LOW: 0, true: 1, false: 0, INPUT: 0, OUTPUT: 1, INPUT_PULLUP: 2, LED_BUILTIN: 13 };
for (let i = 0; i < 6; i++) fixedNames[`A${i}`] = 100 + i;
const pinName = (n: number) => n >= 100 ? `A${n - 100}` : String(n);
const argCount: Record<string, number[]> = {
  analogRead: [1], digitalRead: [1], digitalWrite: [2], analogWrite: [2], pinMode: [2], delay: [1], abs: [1], min: [2], max: [2],
  'Serial.begin': [1], 'Serial.print': [1], 'Serial.println': [0, 1],
};
const silent = new Set(['digitalWrite', 'analogWrite', 'pinMode', 'delay', 'Serial.begin', 'Serial.print', 'Serial.println']);

function read(source: string): Token[] {
  const tokens: Token[] = []; let i = 0, line = 1;
  while (i < source.length) {
    const c = source[i];
    if (c === '\n') { line++; i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (source.startsWith('//', i)) { while (i < source.length && source[i] !== '\n') i++; continue; }
    if (source.startsWith('/*', i)) {
      const end = source.indexOf('*/', i + 2);
      if (end < 0) throw new CodeError(line, 'This comment starts with /* but never ends with */.');
      line += source.slice(i, end).split('\n').length - 1; i = end + 2; continue;
    }
    const rest = source.slice(i);
    const word = /^[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?/.exec(rest)?.[0];
    if (word) { tokens.push({ kind: 'name', text: word, line }); i += word.length; continue; }
    const number = /^\d+(?:\.\d+)?/.exec(rest)?.[0];
    if (number) {
      if (number.includes('.')) throw new CodeError(line, 'Use whole numbers here. An int can’t hold a decimal.');
      tokens.push({ kind: 'number', text: number, line }); i += number.length; continue;
    }
    if (c === '"') {
      const end = source.indexOf('"', i + 1);
      if (end < 0 || source.slice(i, end).includes('\n')) throw new CodeError(line, 'This text needs a closing ".');
      tokens.push({ kind: 'text', text: source.slice(i + 1, end), line }); i = end + 1; continue;
    }
    const mark = /^(?:\+\+|--|\+=|-=|==|!=|<=|>=|&&|\|\||[-+*/%<>=!(){};,])/.exec(rest)?.[0];
    if (c === '?') throw new CodeError(line, 'This page doesn’t know ? and :. Use if and else.');
    if (!mark) throw new CodeError(line, c === '&' || c === '|' ? `Write ${c}${c}, with two of them.` : `I can’t read “${c}” here.`);
    tokens.push({ kind: 'mark', text: mark, line }); i += mark.length;
  }
  tokens.push({ kind: 'end', text: '', line });
  return tokens;
}

function parse(source: string): { globals: Stmt[]; setup: Stmt[]; loop: Stmt[] } {
  const tokens = read(source); let at = 0, depth = 0;
  const now = () => tokens[at];
  const before = () => tokens[Math.max(0, at - 1)];
  const is = (text: string) => now().text === text && now().kind !== 'text';
  const eat = (text: string) => is(text) ? (at++, true) : false;
  const need = (text: string, message: string, line = before().line) => { if (!eat(text)) throw new CodeError(line, message); };
  const semi = () => need(';', 'This line needs a ; at the end.');

  const levels = [['||'], ['&&'], ['==', '!='], ['<', '<=', '>', '>='], ['+', '-'], ['*', '/', '%']];
  function expr(level = 0): Expr {
    if (level === levels.length) return unary();
    let a = expr(level + 1);
    while (now().kind === 'mark' && levels[level].includes(now().text)) { const { text: op, line } = tokens[at++]; a = { t: 'two', op, a, b: expr(level + 1), line }; }
    return a;
  }
  function unary(): Expr {
    if (++depth > 60) throw new CodeError(now().line, 'There are too many brackets here.');
    try {
      if (eat('!')) return { t: 'not', a: unary() };
      if (eat('-')) return { t: 'minus', a: unary() };
      if (eat('(')) { const inner = expr(); need(')', 'A bracket ( is missing its ).'); return inner; }
      const token = now();
      if (token.kind === 'number') { at++; return { t: 'num', v: Number(token.text) }; }
      if (token.kind === 'text') { at++; return { t: 'num', v: 0 }; }
      if (token.kind === 'name') { at++; return is('(') ? call(token) : { t: 'name', name: token.text, line: token.line }; }
      throw new CodeError(before().line, 'Something is missing on this line. I expected a number or a name.');
    } finally { depth--; }
  }
  function call({ text: name, line }: Token): Expr {
    at++;
    const args: Expr[] = [];
    if (!is(')')) do args.push(expr()); while (eat(','));
    need(')', 'A bracket ( is missing its ).');
    if (!(name in argCount)) {
      const close = Object.keys(argCount).find((known) => known.toLowerCase() === name.toLowerCase());
      throw new CodeError(line, close ? `Capital letters matter. Write ${close}.` : `This page doesn’t know ${name}().`);
    }
    if (!argCount[name].includes(args.length)) throw new CodeError(line, `${name}() needs ${argCount[name].at(-1) === 1 ? 'one value' : 'two values'} in its brackets.`);
    return { t: 'call', name, args, line };
  }
  function make(): Stmt[] {
    let fixed = false; const { line } = now();
    while (types.has(now().text)) { if (now().text === 'const') fixed = true; at++; }
    const made: Stmt[] = [];
    do {
      const token = now();
      if (token.kind !== 'name' || token.text in fixedNames) throw new CodeError(line, 'This line needs a name for the new variable.');
      at++;
      made.push({ t: 'make', name: token.text, value: eat('=') ? expr() : undefined, fixed, line: token.line });
    } while (eat(','));
    semi();
    return made;
  }
  function body(): Stmt[] {
    if (!is('{')) return statement();
    const open = tokens[at++].line, list: Stmt[] = [];
    while (!is('}')) { if (now().kind === 'end') throw new CodeError(open, 'This { is missing its }.'); list.push(...statement()); }
    at++;
    return list;
  }
  function statement(): Stmt[] {
    const token = now();
    if (eat(';')) return [];
    if (is('{')) return [{ t: 'block', body: body() }];
    if (types.has(token.text)) return make();
    if (eat('if')) {
      need('(', 'if needs brackets around its test.');
      const test = expr();
      if (is('=')) throw new CodeError(now().line, 'One = stores a value. To compare, use ==.');
      need(')', 'A bracket ( is missing its ).');
      if (is(';')) throw new CodeError(now().line, 'Take away the ; after the brackets. It ends the if too early.');
      const yes = body();
      return [{ t: 'if', test, yes, no: eat('else') ? body() : undefined }];
    }
    if (token.text === 'else') throw new CodeError(token.line, 'This else has no if just before it.');
    if (['while', 'for', 'do'].includes(token.text)) throw new CodeError(token.line, `You don’t need ${token.text} here. loop() already repeats.`);
    if (eat('return')) { semi(); return [{ t: 'return' }]; }
    if (is('++') || is('--')) {
      const op = tokens[at++].text, name = tokens[at++]; semi();
      return [{ t: 'set', name: name.text, op: op === '++' ? '+=' : '-=', value: { t: 'num', v: 1 }, line: token.line }];
    }
    if (token.kind !== 'name') throw new CodeError(token.line, token.text === '}' ? 'There is one } too many.' : `I didn’t expect ${token.text || 'the code to stop'} here.`);
    at++;
    if (is('(')) { const made = call(token); semi(); return [{ t: 'call', call: made }]; }
    if (is('++') || is('--')) { const op = tokens[at++].text; semi(); return [{ t: 'set', name: token.text, op: op === '++' ? '+=' : '-=', value: { t: 'num', v: 1 }, line: token.line }]; }
    if (is('=') || is('+=') || is('-=')) { const op = tokens[at++].text, value = expr(); semi(); return [{ t: 'set', name: token.text, op, value, line: token.line }]; }
    if (is('==')) throw new CodeError(token.line, 'Two = compare. To store a value, use one =.');
    throw new CodeError(token.line, `I can’t tell what to do with ${token.text}.`);
  }

  const globals: Stmt[] = []; const parts: Record<string, Stmt[]> = {};
  while (now().kind !== 'end') {
    if (eat('void')) {
      const name = tokens[at++];
      if (name.text !== 'setup' && name.text !== 'loop') throw new CodeError(name.line, 'Keep your lines inside loop(). This page doesn’t run extra functions.');
      need('(', `${name.text} needs ( ) after it.`); need(')', `${name.text} needs ( ) after it.`);
      if (!is('{')) throw new CodeError(name.line, `${name.text}() needs a { to open it.`);
      parts[name.text] = body();
    } else if (types.has(now().text)) globals.push(...make());
    else throw new CodeError(now().line, is('}') ? 'There is one } too many.' : 'This line is outside loop(). Move it inside.');
  }
  if (!parts.loop) throw new CodeError(1, 'I can’t find void loop().');
  return { globals, setup: parts.setup ?? [], loop: parts.loop };
}

interface Slot { value: number; fixed: boolean }
const stop = Symbol('return');

/** Runs setup once, then loop once for each pass, and reports every global after each pass. */
export function runCode(source: string, passes: readonly Pass[]): Run {
  try {
    const program = parse(source);
    const globals = new Map<string, Slot>(); const pins: Record<string, number> = {};
    let pass: Pass = passes[0] ?? {}, warning: { line: number; message: string } | undefined;
    const find = (scopes: Map<string, Slot>[], name: string, line: number): Slot => {
      for (let i = scopes.length - 1; i >= 0; i--) { const slot = scopes[i].get(name); if (slot) return slot; }
      const known = scopes.flatMap((scope) => [...scope.keys()]).find((key) => key.toLowerCase() === name.toLowerCase());
      throw new CodeError(line, known ? `Capital letters matter. You made ${known}, not ${name}.` : `${name} hasn’t been made yet. Check the spelling, or make it with int ${name} = 0;`);
    };
    const value = (e: Expr, scopes: Map<string, Slot>[]): number => {
      switch (e.t) {
        case 'num': return e.v;
        case 'name': return e.name in fixedNames ? fixedNames[e.name] : find(scopes, e.name, e.line).value;
        case 'not': return value(e.a, scopes) ? 0 : 1;
        case 'minus': return -value(e.a, scopes);
        case 'two': {
          const a = value(e.a, scopes);
          if (e.op === '&&') return a && value(e.b, scopes) ? 1 : 0;
          if (e.op === '||') return a || value(e.b, scopes) ? 1 : 0;
          const b = value(e.b, scopes);
          if ((e.op === '/' || e.op === '%') && b === 0) throw new CodeError(e.line, 'This line divides by zero.');
          switch (e.op) {
            case '+': return a + b; case '-': return a - b; case '*': return a * b; case '/': return Math.trunc(a / b); case '%': return a % b;
            case '<': return +(a < b); case '<=': return +(a <= b); case '>': return +(a > b); case '>=': return +(a >= b); case '==': return +(a === b); default: return +(a !== b);
          }
        }
        case 'call': {
          const args = e.args.map((arg) => value(arg, scopes));
          switch (e.name) {
            case 'analogRead': {
              // On a real board analogRead(0) and analogRead(A0) are the same pin.
              const pin = pinName(args[0] < 6 ? args[0] + 100 : args[0]), reading = pass.analog?.[pin];
              if (reading === undefined) throw new CodeError(e.line, `Nothing is connected to ${pin}.`);
              return reading;
            }
            case 'digitalRead': {
              const pin = pinName(args[0]), level = pass.digital?.[pin];
              if (level === undefined) throw new CodeError(e.line, `Nothing you can read with digitalRead is on pin ${pin}.`);
              return level;
            }
            case 'digitalWrite': case 'analogWrite': pins[pinName(args[0])] = args[1]; return 0;
            case 'abs': return Math.abs(args[0]); case 'min': return Math.min(args[0], args[1]); case 'max': return Math.max(args[0], args[1]);
            default: return 0;
          }
        }
      }
    };
    const checked = (e: Expr, scopes: Map<string, Slot>[]) => {
      if (e.t === 'call' && silent.has(e.name)) throw new CodeError(e.line, `${e.name}() doesn’t give back a value.`);
      return value(e, scopes);
    };
    const run = (list: readonly Stmt[], scopes: Map<string, Slot>[]) => {
      for (const s of list) {
        switch (s.t) {
          case 'make': {
            const scope = scopes[scopes.length - 1];
            if (scope.has(s.name)) throw new CodeError(s.line, `${s.name} was already made. Leave out int to change it.`);
            // Legal in Arduino, but the new copy disappears at the end of its block and the real one never changes.
            if (scope !== globals && globals.has(s.name)) warning ??= { line: s.line, message: `This makes a second ${s.name} that disappears straight away. Leave out the type to change the real one.` };
            scope.set(s.name, { value: s.value ? checked(s.value, scopes) : 0, fixed: s.fixed }); break;
          }
          case 'set': {
            const slot = find(scopes, s.name, s.line);
            if (slot.fixed) throw new CodeError(s.line, `${s.name} is const, so it can’t change.`);
            const v = checked(s.value, scopes);
            slot.value = s.op === '=' ? v : s.op === '+=' ? slot.value + v : slot.value - v; break;
          }
          case 'if': if (value(s.test, scopes)) run(s.yes, [...scopes, new Map()]); else if (s.no) run(s.no, [...scopes, new Map()]); break;
          case 'block': run(s.body, [...scopes, new Map()]); break;
          case 'call': value(s.call, scopes); break;
          case 'return': throw stop;
        }
      }
    };
    const whole = (list: readonly Stmt[]) => { try { run(list, [globals, new Map()]); } catch (error) { if (error !== stop) throw error; } };
    run(program.globals, [globals]);
    whole(program.setup);
    const trace: Record<string, number>[] = [], outputs: Record<string, number>[] = [];
    for (const next of passes) {
      pass = next; whole(program.loop);
      trace.push(Object.fromEntries([...globals].map(([name, slot]) => [name, slot.value]))); outputs.push({ ...pins });
    }
    return { ok: true, trace, pins: outputs, ...(warning ? { warning } : {}) };
  } catch (error) {
    if (error instanceof CodeError) return { ok: false, line: error.line, message: error.message };
    throw error;
  }
}
