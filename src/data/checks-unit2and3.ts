import { lines, m, nelson, plus, q, type LessonCheck, type Skill } from './check-kit';
import { round2 } from './checks-unit6b';

export const clip = (id: string, title: string, start: number, end: number, author = 'JensenMath'): Skill['video'] => ({ id, title, author, start, end, seconds: end - start });
const factoring = '-rNLoegrnRQ', quadratics = 'SGUP6BkA870';
/** 2x^2-3x+1 from [2, -3, 1]. */
export const poly = (terms: number[], v = 'x') => terms.map((c, i) => {
  const power = terms.length - 1 - i;
  if (!c) return '';
  const size = Math.abs(c) === 1 && power ? '' : Math.abs(c);
  return `${c < 0 ? '-' : '+'}${size}${power > 1 ? `${v}^${power}` : power ? v : ''}`;
}).join('').replace(/^\+/, '') || '0';
const bracket = (value: number) => value < 0 ? `(${value})` : `${value}`;

export const polynomials: LessonCheck = { ...nelson, skills: [
  {
    id: 'poly-expand', title: 'Expanding and simplifying', remember: 'Expand each pair of brackets first. A minus in front of a bracket changes the sign of everything inside it.',
    video: { id: 'vN0aL-_vIKM', title: 'Simplifying polynomials', author: 'Khan Academy', seconds: 217 },
    book: [q(95, '4', 634), q(107, '1', 634), q(107, '5', 634)], more: [q(132, '6', 637), q(88, '1', 633)],
    ask: (n) => {
      const a = 3 + n % 3, p = 1 + n, r = 2 + n % 4, d = 1 + n % 5, first = [a, a * p - r, -p * r], second = [1, -2 * d, d * d], total = first.map((v, i) => v - second[i]);
      return {
        prompt: `Expand and simplify ${m`(x+${p})(${a}x-${r})-(x-${d})^2`}. Write it as ${m`Ax^2+Bx+C`}.`,
        parts: ['A', 'B', 'C'].map((name, i) => ({ label: `$${name}=$`, value: total[i] })),
        solution: lines(m`(x+${p})(${a}x-${r})=${poly(first)}`, m`(x-${d})^2=${poly(second)}`, 'Subtract every term of the second one:', m`${poly(total)}`),
      };
    },
  },
  {
    id: 'factor-one', title: 'Common factor, then a simple trinomial', remember: 'Take out the common factor first. Then find two numbers that multiply to the last term and add to the middle one.',
    video: clip(factoring, 'Trinomials that start with x²', 722, 1070),
    book: [q(102, '1', 634), q(102, '5', 634), q(132, '7', 637)], more: [q(102, '4', 634), q(134, '5', 637)],
    ask: (n) => {
      const k = 2 + n % 3, low = -(2 + n % 5), high = 3 + n, inside = [1, low + high, low * high];
      return {
        prompt: `Factor ${m`${poly(inside.map((v) => v * k))}`} fully. Write it as ${m`k(x+p)(x+q)`} with ${m`p<q`}.`,
        parts: [{ label: '$k=$', value: k }, { label: '$p=$', value: low }, { label: '$q=$', value: high }],
        solution: lines(`Take out ${k}: ${m`${k}(${poly(inside)})`}.`, `Which two numbers multiply to ${m`${low * high}`} and add to ${m`${low + high}`}? ${m`${low}`} and ${m`${high}`}.`, m`${k}(x${plus(low)})(x${plus(high)})`),
      };
    },
  },
  {
    id: 'factor-two', title: 'Trinomials with a number in front', remember: 'Multiply the first and last numbers. Find two numbers that multiply to that and add to the middle, split the middle term, then group. Expand to check.',
    video: clip(factoring, 'Trinomials with a number in front of x²', 1070, 1383),
    book: [q(102, '3', 634), q(107, '7', 635), q(132, '8', 637)], more: [q(134, '5', 637)],
    ask: (n) => {
      const a = [2, 3, 5][n % 3], p = [1, -1, 7, -7][n % 4], r = (n % 2 ? 1 : -1) * (2 + n % 5), all = [a, a * r + p, p * r];
      return {
        prompt: `Factor ${m`${poly(all)}`}. Write it as ${m`(${a}x+p)(x+q)`}.`,
        parts: [{ label: '$p=$', value: p }, { label: '$q=$', value: r }],
        solution: lines(m`${a}\times ${bracket(p * r)}=${a * p * r}`, `Two numbers that multiply to ${m`${a * p * r}`} and add to ${m`${all[1]}`}: ${m`${a * r}`} and ${m`${p}`}.`, m`${a}x(x${plus(r)})${p < 0 ? '-' : '+'}${Math.abs(p) === 1 ? '1' : Math.abs(p)}(x${plus(r)})`, m`(${a}x${plus(p)})(x${plus(r)})`),
      };
    },
  },
  {
    id: 'factor-square', title: 'Difference of squares and perfect squares', remember: '$a^2-b^2=(a-b)(a+b)$. $a^2-2ab+b^2=(a-b)^2$. Look for square numbers at both ends.',
    video: clip(factoring, 'Difference of squares', 1383, 1604),
    book: [q(103, '6', 634), q(107, '8', 635)], more: [q(132, '8', 637), q(134, '5', 637)],
    ask: (n) => {
      const [a, b] = [[2, 3], [3, 4], [4, 5], [5, 2], [2, 7], [7, 3], [3, 8], [5, 6], [4, 9], [9, 2], [6, 5], [8, 3]][n], square = n % 2 === 1;
      return {
        prompt: square ? `Factor ${m`${poly([a * a, -2 * a * b, b * b])}`}. Write it as ${m`(ax-b)^2`} with ${m`a,b>0`}.` : `Factor ${m`${a * a}x^2-${b * b}`}. Write it as ${m`(ax-b)(ax+b)`} with ${m`a,b>0`}.`,
        parts: [{ label: '$a=$', value: a }, { label: '$b=$', value: b }],
        solution: square ? lines(m`${a * a}x^2=(${a}x)^2,\quad ${b * b}=${b}^2`, m`2(${a}x)(${b})=${2 * a * b}x\text{, which matches the middle term}`, m`(${a}x-${b})^2`) : lines(m`${a * a}x^2=(${a}x)^2,\quad ${b * b}=${b}^2`, m`(${a}x-${b})(${a}x+${b})`),
      };
    },
  },
  {
    id: 'factor-group', title: 'Factoring by grouping', remember: 'With four terms, pair them up and factor each pair. The same bracket should appear twice. Then check whether anything left can still be factored.',
    video: clip(factoring, 'Factoring by grouping', 408, 722),
    book: [q(102, '2', 634), q(103, '7', 634)], more: [q(134, '6', 637), q(107, '8', 635)],
    ask: (n) => {
      const r = 2 + n % 4, p = (n % 2 ? -1 : 1) * (6 + n);
      return {
        prompt: `Factor ${m`${poly([1, p, -r * r, -p * r * r])}`} fully. Write it as ${m`(x+p)(x-q)(x+q)`} with ${m`q>0`}.`,
        parts: [{ label: '$p=$', value: p }, { label: '$q=$', value: r }],
        solution: lines(m`x^2(x${plus(p)})-${r * r}(x${plus(p)})`, m`(x${plus(p)})(x^2-${r * r})`, `${m`x^2-${r * r}`} is a difference of squares, so keep going.`, m`(x${plus(p)})(x-${r})(x+${r})`),
      };
    },
  },
] };

export const rationals: LessonCheck = { ...nelson, skills: [
  {
    id: 'rational-simplify', title: 'Simplifying and restrictions', remember: 'Factor the top and bottom. State the restrictions before you cancel: any $x$ that makes the original bottom zero isn’t allowed.',
    video: { id: 'i6HIGLPlIGk', title: 'Simplifying and finding restricted values', author: 'Brian McLogan', seconds: 149 },
    book: [q(112, '2', 635), q(112, '3', 635), q(113, '5', 635), q(113, '10', 635)], more: [q(132, '10', 637), q(113, '6', 635)],
    ask: (n) => {
      const p = 1 + n, r = 2 + n % 4, s = 6 + n % 3;
      return {
        prompt: `Simplify ${m`\frac{${poly([1, p - r, -p * r])}}{${poly([1, -r - s, r * s])}}`} to ${m`\frac{x+p}{x+q}`}, and state the two restrictions.`,
        parts: [{ label: '$p=$', value: p }, { label: '$q=$', value: -s }, { label: '$x\\ne$ (smaller)', value: r }, { label: '$x\\ne$ (larger)', value: s }],
        solution: lines(m`\frac{(x+${p})(x-${r})}{(x-${s})(x-${r})}`, `The original bottom is zero at ${m`x=${r}`} and ${m`x=${s}`}, so neither is allowed, even though one bracket cancels.`, m`\frac{x+${p}}{x-${s}},\ x\ne ${r},${s}`),
      };
    },
  },
  {
    id: 'rational-multiply', title: 'Multiplying and dividing', remember: 'To divide, flip the second fraction and multiply. Factor everything, then cancel. When dividing, the top of the second fraction can’t be zero either.',
    video: { id: '6NHiw8pAtQw', title: 'Multiplying and dividing rational expressions', author: 'Mario’s Math Tutoring', seconds: 307 },
    book: [q(121, '1', 635), q(121, '2', 635), q(121, '3', 635), q(122, '5', 635)], more: [q(122, '4', 635), q(122, '6', 635)],
    ask: (n) => {
      const p = 2 + n, a = 2 + n % 3, j = 2 + n % 4;
      return {
        prompt: `Simplify ${m`\frac{x^2-${p * p}}{${a}x}\div\frac{x+${p}}{${a * j}}`} to ${m`\frac{A(x-B)}{x}`}. Which value of ${m`x`}, other than 0, isn’t allowed?`,
        parts: [{ label: '$A=$', value: j }, { label: '$B=$', value: p }, { label: '$x\\ne$', value: -p }],
        solution: lines(m`\frac{(x-${p})(x+${p})}{${a}x}\times\frac{${a * j}}{x+${p}}`, m`\frac{${a * j}(x-${p})}{${a}x}=\frac{${j}(x-${p})}{x}`, `${m`x+${p}`} was on the bottom after flipping, so ${m`x\ne -${p}`}.`),
      };
    },
  },
  {
    id: 'rational-add', title: 'Adding and subtracting', remember: 'Make the bottoms match, then combine the tops. When subtracting, put the second top in brackets so the minus reaches every term.',
    video: { id: 'losTjwR1HD0', title: 'Unlike denominators', author: 'Mathispower4u', seconds: 296 },
    book: [q(128, '1', 636), q(128, '2', 636), q(128, '3', 636), q(128, '6', 636)], more: [q(128, '5', 636), q(134, '7', 638)],
    ask: (n) => {
      const a = 5 + n % 4, b = 2 + n % 3, p = 1 + n, r = 2 + n % 5, sign = n % 2 ? -1 : 1, M = a + sign * b, N = -a * r + sign * b * p;
      return {
        prompt: `Write ${m`\frac{${a}}{x+${p}}${sign < 0 ? '-' : '+'}\frac{${b}}{x-${r}}`} as ${m`\frac{Mx+N}{(x+${p})(x-${r})}`}.`,
        parts: [{ label: '$M=$', value: M }, { label: '$N=$', value: N }],
        solution: lines(m`\frac{${a}(x-${r})${sign < 0 ? '-' : '+'}${b}(x+${p})}{(x+${p})(x-${r})}`, m`${a}x-${a * r}${sign < 0 ? '-' : '+'}${b}x${sign < 0 ? '-' : '+'}${b * p}=${poly([M, N])}`),
      };
    },
  },
] };

export const quadratic: LessonCheck = { ...nelson, skills: [
  {
    id: 'quad-vertex', title: 'Finding the vertex', remember: 'The vertex is at $x=-\\frac{b}{2a}$. Put that $x$ back in to get the maximum or minimum. Opens down means maximum.',
    video: clip(quadratics, 'Three ways to find the vertex', 1241, 1416),
    book: [q(153, '2', 639), q(153, '3', 639), q(153, '4', 639), q(170, '5', 642)], more: [q(202, '4', 644), q(153, '1', 639)],
    ask: (n) => {
      const a = [1, -1, 2, -2, 3, -3][n % 6], h = (n % 2 ? -1 : 1) * (1 + n % 7), k = 3 + n, all = [a, -2 * a * h, a * h * h + k];
      return {
        prompt: `Find the vertex of ${m`f(x)=${poly(all)}`}. Is it a maximum or a minimum?`,
        parts: [{ label: '$x=$', value: h }, { label: '$y=$', value: k }, { label: 'This is a', options: ['maximum', 'minimum'], value: a < 0 ? 'maximum' : 'minimum' }],
        solution: lines(m`x=-\frac{b}{2a}=-\frac{${all[1]}}{2(${a})}=${h}`, m`f(${h})=${k}`, `${m`a=${a}`}, so it opens ${a < 0 ? 'down and the vertex is a maximum' : 'up and the vertex is a minimum'}.`),
      };
    },
  },
  {
    id: 'quad-solve', title: 'Solving by factoring', remember: 'Get 0 on one side, factor, then set each bracket equal to 0. $(2x-3)=0$ gives $x=\\frac32$, not 3.',
    video: clip(quadratics, 'Solving by factoring', 738, 877),
    book: [q(177, '1', 642), q(177, '4a and e', 642)], more: [q(177, '5b', 642), q(185, '2', 642)],
    ask: (n) => {
      const a = [2, 4, 5][n % 3], p = [1, 3, 7, 9][n % 4], r = 2 + n % 5, all = [a, a * r - p, -p * r], c = 1 + n % 3;
      return {
        prompt: `Solve ${m`${poly([all[0], all[1] + c, all[2]])}=${c === 1 ? '' : c}x`}.`,
        parts: [{ label: '$x=$', value: p / a }, { label: 'or $x=$', value: -r }], anyOrder: true,
        solution: lines(`Bring everything to one side: ${m`${poly(all)}=0`}.`, m`(${a}x-${p})(x+${r})=0`, m`x=\frac{${p}}{${a}}\text{ or }x=-${r}`),
      };
    },
  },
  {
    id: 'quad-formula', title: 'The quadratic formula', remember: '$x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}$. Put negatives in brackets, and divide the whole top by $2a$.',
    video: clip(quadratics, 'The quadratic formula', 977, 1112),
    book: [q(177, '2', 642), q(177, '4b, c, d and f', 642), q(177, '5a', 642)], more: [q(177, '3', 642)],
    ask: (n) => {
      const a = 1 + n % 3, b = (n % 2 ? -1 : 1) * (5 + n), c = -(3 + n % 4), D = b * b - 4 * a * c, root = Math.sqrt(D), xs = [(-b + root) / (2 * a), (-b - root) / (2 * a)];
      return {
        prompt: `Solve ${m`${poly([a, b, c])}=0`}. Round to two decimal places.`,
        parts: [{ label: '$x=$', value: round2(xs[0]) }, { label: 'or $x=$', value: round2(xs[1]) }], anyOrder: true,
        solution: lines(m`b^2-4ac=${bracket(b)}^2-4(${a})(${c})=${D}`, m`x=\frac{${-b}\pm\sqrt{${D}}}{${2 * a}}`, m`x\approx ${round2(xs[0])}\text{ or }${round2(xs[1])}`),
      };
    },
  },
  {
    id: 'quad-zeros', title: 'How many zeros?', remember: 'Work out $b^2-4ac$. Positive: 2 zeros. Zero: 1 zero. Negative: no zeros.',
    video: clip(quadratics, 'The discriminant', 1112, 1241),
    book: [q(185, '3', 642), q(185, '4', 642), q(185, '6', 642), q(185, '9', 642)], more: [q(185, '1', 642), q(185, '5', 642), q(204, '7', 645)],
    ask: (n) => {
      const s = 2 + n, all = n % 3 === 0 ? [1, 2 * s, s * s] : n % 3 === 1 ? [2, s, s * s] : [3, -s, -(1 + n % 4)], D = all[1] ** 2 - 4 * all[0] * all[2];
      return {
        prompt: `For ${m`f(x)=${poly(all)}`}, find ${m`b^2-4ac`}. How many zeros does the function have?`,
        parts: [{ label: '$b^2-4ac=$', value: D }, { label: 'Zeros', value: D > 0 ? 2 : D === 0 ? 1 : 0 }],
        solution: lines(m`${bracket(all[1])}^2-4(${all[0]})(${all[2]})=${D}`, D > 0 ? 'Positive, so there are 2 zeros.' : D === 0 ? 'Exactly 0, so there is 1 zero.' : 'Negative, so there are no zeros.'),
      };
    },
  },
  {
    id: 'quad-word', title: 'Greatest height, profit or area', remember: '“Greatest” or “least” means find the vertex. The $x$ of the vertex says when, and the $y$ says how much.',
    video: { id: 's3L__Mi79Ho', title: 'Maximum height word problems', author: 'Math with Mr. Barnes', seconds: 299 },
    book: [q(170, '6', 642), q(170, '7', 642), q(170, '8', 642), q(202, '5', 644)], more: [q(204, '4', 645)],
    ask: (n) => {
      const t = 2 + n % 5, start = 2 + n;
      return {
        prompt: `A ball’s height in metres after ${m`t`} seconds is ${m`h(t)=-5t^2+${10 * t}t+${start}`}. When is it highest, and how high is it then?`,
        parts: [{ label: 'Time (s)', value: t }, { label: 'Height (m)', value: 5 * t * t + start }],
        solution: lines(m`t=-\frac{${10 * t}}{2(-5)}=${t}`, m`h(${t})=-5(${t})^2+${10 * t}(${t})+${start}=${5 * t * t + start}`),
      };
    },
  },
] };

export const radicals: LessonCheck = { ...nelson, skills: [
  {
    id: 'radical-simplify', title: 'Simplifying radicals', remember: 'Pull out the biggest square number: $\\sqrt{72}=\\sqrt{36}\\sqrt2=6\\sqrt2$. Multiply it by any number already in front.',
    video: { id: 'u2Z1hoXSrXk', title: 'Simplifying radicals', author: 'Mario’s Math Tutoring', seconds: 222 },
    book: [q(167, '1', 641), q(167, '4', 641), q(170, '13', 642)], more: [q(202, '9a and b', 645)],
    ask: (n) => {
      const inside = [2, 3, 5, 6, 7, 10][n % 6], k = 2 + n % 5, out = 2 + n % 3;
      return {
        prompt: `Write ${m`${out}\sqrt{${k * k * inside}}`} as ${m`a\sqrt b`} in simplest form.`,
        parts: [{ label: '$a=$', value: out * k }, { label: '$b=$', value: inside }],
        solution: lines(m`\sqrt{${k * k * inside}}=\sqrt{${k * k}}\sqrt{${inside}}=${k}\sqrt{${inside}}`, m`${out}\times ${k}\sqrt{${inside}}=${out * k}\sqrt{${inside}}`),
      };
    },
  },
  {
    id: 'radical-add', title: 'Adding and subtracting radicals', remember: 'Simplify every radical first. Then combine only the ones with the same number under the root, just like $x$-terms.',
    video: { id: 'o9onBMWckDc', title: 'Adding and subtracting radicals', author: 'Brian McLogan', seconds: 221 },
    book: [q(167, '3', 641), q(170, '14c and d', 642), q(202, '9c', 645)], more: [q(202, '11', 645)],
    ask: (n) => {
      const r = [2, 3, 5, 6][n % 4], a = 2 + n % 3, p = 2 + n % 4, b = 1 + n % 2, s = 5 + n % 3, total = a * p + b * s - 1;
      return {
        prompt: `Simplify ${m`${a}\sqrt{${p * p * r}}+${b === 1 ? '' : b}\sqrt{${s * s * r}}-\sqrt{${r}}`} to ${m`a\sqrt{${r}}`}.`,
        parts: [{ label: '$a=$', value: total }],
        solution: lines(m`${a}\sqrt{${p * p * r}}=${a * p}\sqrt{${r}},\quad ${b === 1 ? '' : b}\sqrt{${s * s * r}}=${b * s}\sqrt{${r}}`, m`${a * p}+${b * s}-1=${total}`, m`${total}\sqrt{${r}}`),
      };
    },
  },
  {
    id: 'radical-multiply', title: 'Multiplying radicals', remember: 'Numbers in front multiply together, and numbers under the roots multiply together. With brackets, expand all four products. $\\sqrt5\\times\\sqrt5=5$.',
    video: { id: 'OZy2lpOfGCc', title: 'Multiplying two brackets with radicals', author: 'Brian McLogan', seconds: 188 },
    book: [q(167, '2', 641), q(167, '5', 641), q(170, '14e and f', 642)], more: [q(202, '9d', 645), q(204, '6a and b', 645)],
    ask: (n) => {
      const r = [2, 3, 5, 6, 7][n % 5], a = 1 + n % 4, b = 2 + n % 3, c = 3 + n % 5;
      return {
        prompt: `Expand and simplify ${m`(${a}+${b}\sqrt{${r}})(${c}-\sqrt{${r}})`}. Write it as ${m`p+q\sqrt{${r}}`}.`,
        parts: [{ label: '$p=$', value: a * c - b * r }, { label: '$q=$', value: b * c - a }],
        solution: lines(m`${a * c}-${a === 1 ? '' : a}\sqrt{${r}}+${b * c}\sqrt{${r}}-${b}(${r})`, m`p=${a * c}-${b * r}=${a * c - b * r}`, m`q=${b * c}-${a}=${b * c - a}`),
      };
    },
  },
  {
    id: 'quad-inverse', title: 'Inverse of a quadratic', remember: 'Write it in vertex form, swap $x$ and $y$, then undo it: subtract, divide, square root, add. Keep only the $+$ root if the original has $x\\ge h$.',
    video: { id: '9IUoAqlmoUY', title: 'Inverse of a quadratic with a restricted domain', author: 'Mr H', seconds: 308 },
    book: [q(160, '3', 639), q(170, '9a and b', 642), q(204, '5', 645)], more: [q(202, '8', 644)],
    ask: (n) => {
      const a = 2 + n % 3, h = 1 + n, k = 3 + n % 5, t = 2 + n % 4;
      return {
        prompt: `${m`f(x)=${a}(x-${h})^2+${k}`} for ${m`x\ge ${h}`}. Find ${m`f^{-1}(${a * t * t + k})`} and the smallest ${m`x`} in the domain of ${m`f^{-1}`}.`,
        parts: [{ label: `$f^{-1}(${a * t * t + k})=$`, value: h + t }, { label: 'Smallest $x$', value: k }],
        solution: lines(m`x=${a}(y-${h})^2+${k}\implies y=${h}+\sqrt{\frac{x-${k}}{${a}}}`, m`f^{-1}(${a * t * t + k})=${h}+\sqrt{\frac{${a * t * t}}{${a}}}=${h}+${t}=${h + t}`, `The number under the root can’t be negative, so ${m`x\ge ${k}`}. That is also the range of ${m`f`}.`),
      };
    },
  },
  {
    id: 'line-parabola', title: 'Where a line meets a parabola', remember: 'Set the two equations equal, bring everything to one side and solve. The discriminant says how many points: 2, 1 or 0.',
    video: { id: 'g1-zG0eNKTM', title: 'Solving linear-quadratic systems', author: 'Mr. James', seconds: 375 },
    book: [q(198, '2', 643), q(198, '4a, b and c', 643), q(204, '8', 645)], more: [q(198, '1', 643), q(198, '3', 643)],
    ask: (n) => {
      const r = -(1 + n % 4), s = 2 + n, slope = 1 + n % 3, b = slope - r - s, add = 1 + n % 5, c = r * s + add;
      return {
        prompt: `Find the ${m`x`}-values where ${m`y=${poly([1, b, c])}`} meets ${m`y=${poly([slope, add])}`}.`,
        parts: [{ label: '$x=$', value: r }, { label: 'and $x=$', value: s }], anyOrder: true,
        solution: lines(m`${poly([1, b, c])}=${poly([slope, add])}`, m`${poly([1, -r - s, r * s])}=0`, m`(x${plus(-r)})(x${plus(-s)})=0`, m`x=${r}\text{ or }x=${s}`, 'For the points, put each value into the line to get $y$.'),
      };
    },
  },
] };
