import { drillGoal, lines, m, plus, q, watchSeconds, type CheckQuestion, type LessonCheck, type Skill } from './check-kit';
import { periodic } from './checks-unit6';
import { engineeringChecks } from './checks-engineering';
import { equation, interpreting, modelling, sinCos, sketching, solving, transformations } from './checks-unit6b';
import { polynomials, quadratic, radicals, rationals } from './checks-unit2and3';
import { examOne, examTwo, exponential, exponents, triangles, trigRatios, unit6Review } from './checks-unit4and5';

export type { BookQuestion, CheckQuestion, LessonCheck, Part, Skill } from './check-kit';
const author = 'Mathispower4u';

const functions: LessonCheck = {
  book: 'Nelson Functions 11', pageOffset: 10,
  skills: [
    {
      id: 'evaluate', title: 'Putting values into a function', remember: 'Swap every $x$ for the input, in brackets. Do the exponent before you multiply.',
      video: { id: '_bi0B2zibOg', title: 'Finding function outputs', author, seconds: 325 },
      book: [q(23, '4', 619), q(23, '5', 619), q(23, '7', 619), q(24, '15c', 619)], more: [q(76, '4a to e', 630), q(23, '8b', 619)],
      ask: (n) => {
        const a = 2 + n % 3, b = 3 + n, x = -(2 + n % 2);
        return {
          prompt: `${m`f(x)=-${a}x^2+${b}x-1`}. Find ${m`f(${x})`} and ${m`f\left(\frac12\right)`}.`,
          parts: [{ label: `$f(${x})=$`, value: -a * x * x + b * x - 1 }, { label: '$f(\\frac12)=$', value: -a / 4 + b / 2 - 1 }],
          solution: lines(m`f(${x})=-${a}(${x})^2+${b}(${x})-1=${-a * x * x}${plus(b * x)}-1=${-a * x * x + b * x - 1}`, `The square happens first, so ${m`(${x})^2=${x * x}`}, then multiply by ${m`-${a}`}.`,
            m`f\left(\frac12\right)=-${a}\left(\frac14\right)+${b}\left(\frac12\right)-1=${-a / 4 + b / 2 - 1}`),
        };
      },
    },
    {
      id: 'solve', title: 'Working backwards from an output', remember: '$f(x)=5$ means the output is 5. Set the whole rule equal to 5, move everything to one side and solve for $x$.',
      video: { id: 'GLOmTED1UwA', title: 'Finding inputs from an output', author, seconds: 179 },
      book: [q(23, '11', 619), q(24, '16', 619), q(24, '17', 619)], more: [q(76, '6', 631), q(76, '4f', 630)],
      ask: (n) => {
        const p = 2 + n % 4, r = p + 1 + n % 3, k = 3 + n;
        const constant = k - p * r;
        return {
          prompt: `${m`f(x)=x^2+${r - p === 1 ? '' : r - p}x${constant === 0 ? '' : plus(constant)}`}. Find both values of ${m`x`} where ${m`f(x)=${k}`}.`,
          parts: [{ label: '$x=$', value: p }, { label: 'or $x=$', value: -r }], anyOrder: true,
          solution: lines(m`x^2+${r - p === 1 ? '' : r - p}x${constant === 0 ? '' : plus(constant)}=${k}`, m`x^2+${r - p === 1 ? '' : r - p}x-${p * r}=0`, m`(x-${p})(x+${r})=0`, m`x=${p}\text{ or }x=-${r}`),
        };
      },
    },
    {
      id: 'function', title: 'Is it a function?', remember: 'Each $x$ gets exactly one $y$. Repeated $y$-values are fine. One $x$ with two different $y$-values is not.',
      video: { id: 'zT69oxcMhPw', title: 'Is a relation a function?', author, seconds: 378 },
      book: [q(10, '1', 618), q(10, '2', 618), q(11, '7', 618), q(11, '9', 619)], more: [q(76, '1', 630), q(11, '8', 619)],
      ask: (n) => {
        const [a, b, c] = [1 + n, 4 + n, -(2 + n)];
        return {
          prompt: `The relation ${m`\{(${a},6),(${b},6),(${c},2),(k,9)\}`} is a function for most values of ${m`k`}. Which three values of ${m`k`} stop it being one?`,
          parts: [{ label: '$k=$', value: a }, { label: '$k=$', value: b }, { label: '$k=$', value: c }], anyOrder: true,
          solution: lines(`It fails when ${m`k`} repeats an ${m`x`} that already has a different ${m`y`}.`, m`k=${a},\ ${b},\ ${c}`, `The repeated output 6 is fine. Two different ${m`x`}-values can share a ${m`y`}.`),
        };
      },
    },
    {
      id: 'domain', title: 'Domain and range', remember: 'Domain is the $x$-values you may use: nothing negative under a root, no zero underneath. Range is the $y$-values that come out.',
      video: { id: 'mnaKwseXJ58', title: 'Domain of a square root function', author, seconds: 241 },
      book: [q(37, '9', 620), q(37, '11', 620), q(35, '2', 620)], more: [q(76, '8', 631), q(78, '3', 632)],
      ask: (n) => {
        const h = 3 + n, v = 2 + n, a = 2 + n % 3, flipped = n % 2 === 1;
        const signs = ['≥', '≤'] as const;
        return {
          prompt: `State the domain and range of ${flipped ? m`f(x)=${a}\sqrt{${h}-x}-${v}` : m`f(x)=-${a}\sqrt{x+${h}}+${v}`}.`,
          parts: [{ label: 'Domain: $x$', options: signs, value: flipped ? '≤' : '≥' }, { label: '', value: flipped ? h : -h }, { label: 'Range: $y$', options: signs, value: flipped ? '≥' : '≤' }, { label: '', value: flipped ? -v : v }],
          solution: flipped
            ? lines(m`${h}-x\ge0\implies x\le${h}`, `The root is 0 or more and ${m`${a}`} keeps it positive, so the graph goes up from ${m`-${v}`}.`, m`y\ge-${v}`)
            : lines(m`x+${h}\ge0\implies x\ge-${h}`, `The root is 0 or more, but ${m`-${a}`} flips it, so the graph goes down from ${m`${v}`}.`, m`y\le${v}`),
        };
      },
    },
    {
      id: 'mapping', title: 'Moving points on a graph', remember: 'For $y=af(k(x-d))+c$, each point $(x,y)$ moves to $\\left(\\frac{x}{k}+d,\\ ay+c\\right)$. Divide by $k$, never multiply.',
      note: 'This teacher may use different letters. Your class writes $y=af(k(x-d))+c$.',
      video: { id: '249RGyWx268', title: 'Moving one point with a rule', author, seconds: 197 },
      book: [q(59, '3', 625), q(70, '3', 628), q(60, '12', 627)], more: [q(77, '18', 632), q(77, '19a to c', 632)],
      ask: (n) => {
        const k = 2 + n % 3, times = 2 + n % 2, x = k * times, y = 3 + n % 4, a = 2 + n % 2, d = 1 + n, c = 4 + n;
        return {
          prompt: `The point ${m`(${x},${y})`} is on ${m`y=f(x)`}. Where does it move to on ${m`y=-${a}f\bigl(${k}(x+${d})\bigr)+${c}`}?`,
          parts: [{ label: '$x=$', value: times - d }, { label: '$y=$', value: -a * y + c }],
          solution: lines(m`a=-${a},\ k=${k},\ d=-${d},\ c=${c}`, m`x:\ \frac{${x}}{${k}}-${d}=${times - d}`, m`y:\ -${a}(${y})+${c}=${-a * y + c}`),
        };
      },
    },
    {
      id: 'equation', title: 'Turning a description into an equation', remember: 'Outside changes $y$: $a$ and $c$ do what they say. Inside changes $x$: a horizontal stretch by 3 means $k=\\frac13$, and left means $d$ is negative.',
      note: 'This teacher may use different letters. Your class writes $y=af(k(x-d))+c$.',
      video: { id: 'I1ewjuafzG4', title: 'Describing transformations from a rule', author, seconds: 178 },
      book: [q(70, '4', 628), q(70, '6', 628), q(60, '11', 627), q(71, '16', 629), q(71, '17', 629)], more: [q(77, '17b', 632), q(78, '7', 632), q(78, '8', 632)],
      ask: (n) => {
        const a = 3 + n % 3, h = 2 + n % 4, d = 5 + n, c = 1 + n;
        return {
          prompt: `The graph of ${m`y=f(x)`} is reflected in the ${m`x`}-axis, stretched vertically by a factor of ${a}, stretched horizontally by a factor of ${h}, then moved ${d} left and ${c} down. Find ${m`a,k,d,c`} for ${m`y=af(k(x-d))+c`}.`,
          parts: [{ label: '$a=$', value: -a }, { label: '$k=$', value: 1 / h }, { label: '$d=$', value: -d }, { label: '$c=$', value: -c }],
          solution: lines(`Reflecting in the ${m`x`}-axis makes ${m`a`} negative: ${m`a=-${a}`}.`, `A horizontal stretch by ${h} means ${m`k=\frac1{${h}}`}.`, `Left ${d} means ${m`d=-${d}`}, and down ${c} means ${m`c=-${c}`}.`, m`y=-${a}f\left(\tfrac1{${h}}(x+${d})\right)-${c}`),
        };
      },
    },
    {
      id: 'inverse', title: 'Inverse functions', remember: 'Swap $x$ and $y$, then solve for $y$. $f^{-1}(8)$ asks which input gave 8. It does not mean $\\frac{1}{f(8)}$.',
      video: { id: '5MigilleeY4', title: 'Finding an inverse', author, seconds: 359 },
      book: [q(47, '4', 623), q(47, '5', 623), q(47, '6', 623), q(48, '10', 624)], more: [q(76, '10', 631), q(77, '11', 631), q(78, '5b', 632)],
      ask: (n) => {
        const slope = [2, 4, 5][n % 3], b = slope * (1 + n % 4) + 1, x = 3 + n;
        return {
          prompt: `${m`f(x)=${slope}x-${b}`}. Write ${m`f^{-1}(x)`} as ${m`mx+b`}, then find ${m`f^{-1}(${slope * x - b})`}.`,
          parts: [{ label: '$m=$', value: 1 / slope }, { label: '$b=$', value: b / slope }, { label: `$f^{-1}(${slope * x - b})=$`, value: x }],
          solution: lines(m`x=${slope}y-${b}`, m`y=\frac{x+${b}}{${slope}}=\frac1{${slope}}x+\frac{${b}}{${slope}}`, m`f^{-1}(${slope * x - b})=\frac{${slope * x - b}+${b}}{${slope}}=${x}`),
        };
      },
    },
  ],
};

export const lessonChecks: Record<string, LessonCheck> = {
  'mcr-04-review-u1': functions, 'periodic-functions': periodic,
  'mcr-02-sin-cos': sinCos, 'mcr-03-interpreting': interpreting, 'mcr-05-transformations': transformations, 'mcr-06-sketching': sketching,
  'mcr-07-equation': equation, 'mcr-09-modelling': modelling, 'mcr-12-solving': solving,
  'mcr-08-review-u2a': polynomials, 'mcr-10-review-u2b': rationals, 'mcr-11-review-u3a': quadratic, 'mcr-13-review-u3b': radicals,
  'mcr-14-review-u4a': exponents, 'mcr-15-review-u4b': exponential, 'mcr-16-review-u5a': trigRatios, 'mcr-17-review-u5b': triangles,
  'mcr-18-review-u6': unit6Review, 'mcr-19-exam-1': examOne(functions), 'mcr-20-exam-2': examTwo,
  ...engineeringChecks,
};

/** Reads what a student types: -3, 1/2, 0.5, "x = 4" or a pasted minus sign. */
export function readNumber(text: string): number | undefined {
  const clean = text.replace(/[−–]/g, '-').replace(/\s/g, '').replace(/^[a-z]=/i, '').replace(/^[+$]/, '').replace(/[°%]$/, '').replace(/(\d),(?=\d{3}(?!\d))/g, '$1');
  const match = /^(-?(?:\d+\.?\d*|\.\d+))(?:\/(-?(?:\d+\.?\d*|\.\d+)))?$/.exec(clean);
  if (!match) return undefined;
  const value = Number(match[1]) / (match[2] === undefined ? 1 : Number(match[2]));
  return Number.isFinite(value) ? value : undefined;
}

// Close enough for a repeating decimal rounded to two places, such as 0.33.
const same = (given: number | undefined, value: number) => given !== undefined && Math.abs(given - value) < .0051;

const plainText = (text: string) => text.toUpperCase().replace(/\s/g, '').replace(/^0+(?=.)/, '');

export function isRight(question: CheckQuestion, given: readonly string[]): boolean {
  if (!question.anyOrder) return question.parts.every((part, i) => 'text' in part ? plainText(given[i] ?? '') === plainText(part.value) : typeof part.value === 'string' ? given[i] === part.value : same(readNumber(given[i] ?? ''), part.value));
  const left = given.map(readNumber);
  return question.parts.every((part) => {
    const at = left.findIndex((value) => typeof part.value === 'number' && same(value, part.value));
    if (at < 0) return false;
    left.splice(at, 1);
    return true;
  });
}

export const skillMinutes = (skill: Skill) => Math.ceil(watchSeconds(skill) / 60) + (skill.puzzles ? skill.puzzles.ladder.length * 3 : skill.book.length * 4 || drillGoal * 2) + 4;
