import { lines, m, nelson, plus, q, type LessonCheck, type Skill } from './check-kit';
import { clip, polynomials, quadratic, radicals, rationals } from './checks-unit2and3';
import { equation, interpreting, modelling, sinCos, sketching, solving, tex, transformations, round2 } from './checks-unit6b';

const rules = 'fYI4uDrbEW0', rad = Math.PI / 180;
const round1 = (value: number) => Math.round(value * 10) / 10;
const sin = (degrees: number) => Math.sin(degrees * rad), cos = (degrees: number) => Math.cos(degrees * rad);

export const exponents: LessonCheck = { ...nelson, skills: [
  {
    id: 'exp-negative', title: 'Negative and zero exponents', remember: 'A negative exponent flips the fraction. It doesn’t make the answer negative: $2^{-3}=\\frac18$. Anything except 0 to the power 0 is 1.',
    video: clip(rules, 'Negative exponents', 966, 1308),
    book: [q(222, '4', 646), q(222, '7', 646), q(222, '8', 646)], more: [q(222, '5', 646), q(222, '9', 646)],
    ask: (n) => {
      const [a, b, e] = [[2, 3, 2], [2, 3, 3], [2, 5, 2], [3, 4, 2], [2, 7, 2], [3, 5, 2]][n % 6], minus = n % 2 === 1, c = 4 + n % 5, whole = 2 + n;
      const first = (b / a) ** e * (minus && e % 2 ? -1 : 1);
      return {
        prompt: `Evaluate ${m`\left(${minus ? '-' : ''}\frac{${a}}{${b}}\right)^{-${e}}`} and ${m`${c}^{-1}+${whole}^0`}. Fractions are fine.`,
        parts: [{ label: 'First', value: first }, { label: 'Second', value: 1 / c + 1 }],
        solution: lines(m`\left(${minus ? '-' : ''}\frac{${a}}{${b}}\right)^{-${e}}=\left(${minus ? '-' : ''}\frac{${b}}{${a}}\right)^{${e}}=${first < 0 ? '-' : ''}\frac{${b ** e}}{${a ** e}}`, m`${c}^{-1}+${whole}^0=\frac1{${c}}+1=\frac{${c + 1}}{${c}}`),
      };
    },
  },
  {
    id: 'exp-rational', title: 'Fraction exponents', remember: '$x^{\\frac{m}{n}}$: the bottom number is the root and the top number is the power. Do the root first, so the numbers stay small.',
    video: clip(rules, 'Rational exponents', 1308, 1676),
    book: [q(229, '1', 647), q(229, '5', 647), q(229, '6', 647)], more: [q(229, '4', 647), q(239, '5', 648)],
    ask: (n) => {
      const [base, top, root, r] = [[8, 2, 3, 2], [27, 2, 3, 3], [16, 3, 4, 2], [32, 3, 5, 2], [64, 2, 3, 4], [81, 3, 4, 3], [125, 2, 3, 5], [4, 3, 2, 2], [9, 3, 2, 3], [25, 3, 2, 5], [16, 3, 2, 4], [32, 2, 5, 2]][n];
      return {
        prompt: `Without a calculator, evaluate ${m`${base}^{\frac{${top}}{${root}}}`} and ${m`${base}^{-\frac{1}{${root}}}`}.`,
        parts: [{ label: `$${base}^{\\frac{${top}}{${root}}}=$`, value: r ** top }, { label: `$${base}^{-\\frac{1}{${root}}}=$`, value: 1 / r }],
        solution: lines(root === 2 ? m`\sqrt{${base}}=${r}` : m`\sqrt[${root}]{${base}}=${r}`, m`${base}^{\frac{${top}}{${root}}}=${r}^${top}=${r ** top}`, m`${base}^{-\frac{1}{${root}}}=\frac1{${r}}`),
      };
    },
  },
  {
    id: 'exp-simplify', title: 'Simplifying with exponent laws', remember: 'Multiplying adds exponents, dividing subtracts them, and a power of a power multiplies them. The outside power hits the number too: $(3x)^2=9x^2$.',
    video: { id: '2a_Hd_5_ZYU', title: 'Writing answers with positive exponents', author: 'Anil Kumar', seconds: 188 },
    book: [q(235, '1', 647), q(236, '2', 647), q(236, '4', 647), q(236, '5', 647)], more: [q(236, '7', 647), q(239, '9', 648)],
    ask: (n) => {
      const a = 2 + n % 4, p = 2 + n % 5, r = 1 + n % 3, s = 3 + n % 4, t = 1 + n % 2, x = 2 * p + r, y = 2 * s - t;
      return {
        prompt: `Simplify ${m`\frac{(${a}x^{${p}}y^{-${s}})^2}{${a}x^{-${r}}y^{-${t}}}`} to ${m`\frac{Ax^m}{y^n}`} with positive exponents.`,
        parts: [{ label: '$A=$', value: a }, { label: '$m=$', value: x }, { label: '$n=$', value: y }],
        solution: lines(m`\frac{${a * a}x^{${2 * p}}y^{-${2 * s}}}{${a}x^{-${r}}y^{-${t}}}`, m`x:\ ${2 * p}-(-${r})=${x}`, m`y:\ -${2 * s}-(-${t})=-${y}`, m`\frac{${a}x^{${x}}}{y^{${y}}}`),
      };
    },
  },
  {
    id: 'exp-graph', title: 'Asymptote, $y$-intercept and range', remember: 'For $y=ab^{k(x-d)}+c$, the asymptote is $y=c$. For the $y$-intercept put in $x=0$. The range is above $c$ if $a$ is positive and below $c$ if it’s negative.',
    video: clip('hCWymDG7724', 'Transforming an exponential graph', 312, 660),
    book: [q(251, '1', 648), q(251, '2', 648), q(252, '5', 649)], more: [q(252, '4', 648), q(268, '12', 650)],
    ask: (n) => {
      const a = (n % 2 ? -1 : 1) * (2 + n % 3), base = 2 + n % 2, d = 1 + n % 3, c = n % 4 < 2 ? 4 + n : -(3 + n);
      return {
        prompt: `For ${m`y=${a}(${base})^{x+${d}}${plus(c)}`}, find the ${m`y`}-intercept, the asymptote and the range.`,
        parts: [{ label: '$y$-intercept', value: a * base ** d + c }, { label: 'Asymptote: $y=$', value: c }, { label: 'Range: $y$', options: ['>', '<'], value: a > 0 ? '>' : '<' }, { label: '', value: c }],
        solution: lines(m`x=0:\ y=${a}(${base})^{${d}}${plus(c)}=${a * base ** d}${plus(c)}=${a * base ** d + c}`, `The asymptote is ${m`y=${c}`}.`, `${m`a=${a}`} is ${a > 0 ? 'positive, so the graph stays above it' : 'negative, so the graph stays below it'}.`),
      };
    },
  },
] };

export const exponential: LessonCheck = { ...nelson, skills: [
  {
    id: 'exp-equation', title: 'Solving with the same base', remember: 'Write both sides as powers of the same number. Then the exponents must be equal.',
    video: clip(rules, 'Making the bases match', 1676, 1803),
    book: [q(223, '16', 647)], more: [q(223, '17', 647)],
    ask: (n) => {
      const [base, k] = [[2, 3], [3, 3], [2, 2], [5, 2], [2, 4], [3, 2]][n % 6], big = base ** k, p = 1 + n, r = 1 + n % 4, x = (p + k * r) / (k - 1);
      return {
        prompt: `Solve ${m`${base}^{x+${p}}=${big}^{x-${r}}`}.`,
        parts: [{ label: '$x=$', value: x }],
        solution: lines(m`${big}=${base}^${k}\implies ${base}^{x+${p}}=${base}^{${k}(x-${r})}`, m`x+${p}=${k}x-${k * r}`, m`${p + k * r}=${k === 2 ? '' : k - 1}x`, Number.isInteger(x) ? m`x=${x}` : m`x=\frac{${p + k * r}}{${k - 1}}`),
      };
    },
  },
  {
    id: 'exp-parts', title: 'Reading a growth or decay model', remember: 'In $y=a(b)^x$, $a$ is the starting amount. The rate is $b-1$: 1.03 means up 3%, and 0.95 means down 5%.',
    video: { id: 'J6TwzZaTsbU', title: 'An exponential growth model', author: 'Mario’s Math Tutoring', seconds: 242 },
    book: [q(261, '2', 649), q(261, '3', 649), q(261, '4', 649)], more: [q(262, '7', 649), q(269, '13', 650)],
    ask: (n) => {
      const start = 1200 + 350 * n, percent = [3, 8, 12, 5, 15, 2][n % 6], up = n % 2 === 0, b = up ? 1 + percent / 100 : 1 - percent / 100, t = 4 + n % 5, value = Math.round(start * b ** t);
      return {
        prompt: `A value after ${m`t`} years is ${m`V(t)=${start}(${round2(b)})^t`}. What was the starting value, what is the percent change each year, and what is the value after ${t} years, to the nearest whole number?`,
        parts: [{ label: 'Start', value: start }, { label: 'It goes', options: ['up', 'down'], value: up ? 'up' : 'down' }, { label: 'Percent', value: percent }, { label: `After ${t} years`, value }],
        solution: lines(m`V(0)=${start}`, `${m`${round2(b)}`} is ${percent}% ${up ? 'more' : 'less'} than 1, so it goes ${up ? 'up' : 'down'} ${percent}% a year.`, m`${start}(${round2(b)})^{${t}}\approx ${value}`),
      };
    },
  },
  {
    id: 'exp-build', title: 'Writing the equation from words', remember: 'Start with the first amount, then multiply by $1+r$ for growth or $1-r$ for decay. Losing 9% leaves 91%, so $b=0.91$.',
    video: { id: 'ooZ7Fvfv020', title: 'Turning a growth story into a function', author: 'Brian McLogan', seconds: 195 },
    book: [q(263, '12', 650), q(263, '13', 650), q(270, '4', 651)], more: [q(270, '5', 651), q(263, '10', 650)],
    ask: (n) => {
      const start = 8000 + 1500 * n, percent = [6, 4, 11, 9, 7, 20][n % 6], up = n % 2 === 1, b = round2(1 + (up ? 1 : -1) * percent / 100), t = 3 + n % 6, value = Math.round(start * b ** t);
      return {
        prompt: up ? `A town of ${start} people grows by ${percent}% a year. Write its population as ${m`P=a(b)^t`}, then find it after ${t} years, to the nearest person.` : `A machine worth ${start} dollars loses ${percent}% of its value each year. Write its value as ${m`V=a(b)^t`}, then find it after ${t} years, to the nearest dollar.`,
        parts: [{ label: '$a=$', value: start }, { label: '$b=$', value: b }, { label: `After ${t} years`, value }],
        solution: lines(`${m`b=1${up ? '+' : '-'}${percent / 100}=${b}`}`, m`${start}(${b})^{${t}}\approx ${value}`),
      };
    },
  },
  {
    id: 'exp-double', title: 'Doubling time and half-life', remember: 'The exponent is how many doublings or halvings have happened: $\\frac{t}{D}$ for doubling time $D$, or $\\frac{t}{H}$ for half-life $H$.',
    video: { id: 'GTzvORcnwYE', title: 'Half-life formula and example', author: 'Mario’s Math Tutoring', seconds: 165 },
    book: [q(262, '6', 649), q(262, '9', 650), q(263, '11', 650)], more: [q(269, '14', 651)],
    ask: (n) => {
      const H = 4 + n, half = n % 2 === 0, times = 2 + n % 3, start = half ? 40 * 2 ** times : 50 + 10 * n, end = half ? 40 : start * 2 ** times, t = H * 2 + 1 + n % 3, amount = round1(start * 2 ** ((half ? -1 : 1) * t / H));
      return {
        prompt: half ? `A ${start} mg sample has a half-life of ${H} h. How much is left after ${t} h, to one decimal place? How long until ${end} mg is left?` : `A culture of ${start} cells doubles every ${H} h. How many cells are there after ${t} h, to one decimal place? How long until there are ${end}?`,
        parts: [{ label: `After ${t} h`, value: amount }, { label: 'Time (h)', value: H * times }],
        solution: lines(m`${start}${half ? '\\left(\\frac12\\right)' : '(2)'}^{\frac{${t}}{${H}}}\approx ${amount}`, `From ${start} to ${end} is ${times} ${half ? 'halvings' : 'doublings'}: ${m`${times}\times ${H}=${H * times}`} h.`),
      };
    },
  },
] };

const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [20, 21, 29], [7, 24, 25], [12, 35, 37]];
const simplify: [string, string, string][] = [
  ['\\tan\\theta\\cos\\theta', 'sin θ', '\\frac{\\sin\\theta}{\\cos\\theta}\\times\\cos\\theta=\\sin\\theta'],
  ['(1-\\sin\\theta)(1+\\sin\\theta)', 'cos² θ', '1-\\sin^2\\theta=\\cos^2\\theta'],
  ['\\frac{\\sin\\theta}{\\tan\\theta}', 'cos θ', '\\sin\\theta\\times\\frac{\\cos\\theta}{\\sin\\theta}=\\cos\\theta'],
  ['\\frac{\\tan\\theta}{\\sin\\theta}', 'sec θ', '\\frac{\\sin\\theta}{\\cos\\theta}\\times\\frac{1}{\\sin\\theta}=\\frac1{\\cos\\theta}=\\sec\\theta'],
  ['\\frac{1-\\cos^2\\theta}{\\sin\\theta\\cos\\theta}', 'tan θ', '\\frac{\\sin^2\\theta}{\\sin\\theta\\cos\\theta}=\\frac{\\sin\\theta}{\\cos\\theta}=\\tan\\theta'],
  ['\\cos\\theta\\sec\\theta', '1', '\\cos\\theta\\times\\frac1{\\cos\\theta}=1'],
  ['(1-\\cos\\theta)(1+\\cos\\theta)', 'sin² θ', '1-\\cos^2\\theta=\\sin^2\\theta'],
  ['\\cot\\theta\\sin\\theta', 'cos θ', '\\frac{\\cos\\theta}{\\sin\\theta}\\times\\sin\\theta=\\cos\\theta'],
  ['\\tan^2\\theta\\cos^2\\theta+\\cos^2\\theta', '1', '\\sin^2\\theta+\\cos^2\\theta=1'],
  ['\\frac{\\sin^2\\theta}{1-\\cos\\theta}-1', 'cos θ', '\\frac{(1-\\cos\\theta)(1+\\cos\\theta)}{1-\\cos\\theta}-1=\\cos\\theta'],
  ['\\csc\\theta\\tan\\theta', 'sec θ', '\\frac1{\\sin\\theta}\\times\\frac{\\sin\\theta}{\\cos\\theta}=\\sec\\theta'],
  ['\\sin\\theta\\cos\\theta\\tan\\theta', 'sin² θ', '\\sin\\theta\\cos\\theta\\times\\frac{\\sin\\theta}{\\cos\\theta}=\\sin^2\\theta'],
];

export const trigRatios: LessonCheck = { ...nelson, skills: [
  {
    id: 'trig-reciprocal', title: 'csc, sec and cot', remember: '$\\csc=\\frac1{\\sin}$, $\\sec=\\frac1{\\cos}$, $\\cot=\\frac1{\\tan}$. To find an angle from $\\csc\\theta=1.6$, flip it first and use $\\sin^{-1}(1\\div1.6)$.',
    video: { id: 'gP2EwUmw8BY', title: 'Reciprocal trig ratios', author: 'vinteachesmath', seconds: 283 },
    book: [q(280, '4', 651), q(281, '5', 652), q(281, '7', 652)], more: [q(281, '6', 652), q(304, '4', 656)],
    ask: (n) => {
      const [a, b, hyp] = triples[n % 6], [opp, adj] = n < 6 ? [a, b] : [b, a], angle = Math.round(Math.atan2(opp, adj) / rad);
      return {
        prompt: `In a right triangle, the side opposite ${m`\theta`} is ${opp}, the adjacent side is ${adj} and the hypotenuse is ${hyp}. Find ${m`\csc\theta`}, ${m`\sec\theta`}, ${m`\cot\theta`}, and ${m`\theta`} to the nearest degree.`,
        parts: [{ label: '$\\csc\\theta=$', value: hyp / opp }, { label: '$\\sec\\theta=$', value: hyp / adj }, { label: '$\\cot\\theta=$', value: adj / opp }, { label: '$\\theta$ (degrees)', value: angle }],
        solution: lines(m`\csc\theta=\frac{\text{hyp}}{\text{opp}}=\frac{${hyp}}{${opp}},\quad \sec\theta=\frac{\text{hyp}}{\text{adj}}=\frac{${hyp}}{${adj}},\quad \cot\theta=\frac{\text{adj}}{\text{opp}}=\frac{${adj}}{${opp}}`, m`\theta=\tan^{-1}\left(\frac{${opp}}{${adj}}\right)\approx ${angle}^\circ`),
      };
    },
  },
  {
    id: 'trig-exact', title: 'Exact values at 30°, 45° and 60°', remember: 'Draw the two triangles: sides $1,1,\\sqrt2$ for 45°, and $1,\\sqrt3,2$ for 30° and 60°. $\\sin^2 30^\\circ$ means $(\\sin 30^\\circ)^2$.',
    video: clip('b7x5dPhdtoE', 'The two special triangles', 258, 496),
    book: [q(286, '3', 652), q(287, '4', 652), q(287, '7', 653)], more: [q(304, '6', 656), q(338, '2', 661)],
    ask: (n) => {
      const A = [30, 45, 60][n % 3], B = [60, 45, 30, 60][n % 4], T = [45, 60][n % 2], a = 4 + 4 * (n % 5), b = 8, s = { 30: 1, 45: 2, 60: 3 }[A]!, c = { 30: 3, 45: 2, 60: 1 }[B]!, t = T === 45 ? 1 : 3;
      return {
        prompt: `Use exact values to find ${m`${a}\sin^2 ${A}^\circ+${b}\cos^2 ${B}^\circ-\tan^2 ${T}^\circ`}.`,
        parts: [{ label: 'Value', value: a * s / 4 + b * c / 4 - t }],
        solution: lines(m`\sin^2 ${A}^\circ=\frac{${s}}4,\quad \cos^2 ${B}^\circ=\frac{${c}}4,\quad \tan^2 ${T}^\circ=${t}`, m`${a}\left(\frac{${s}}4\right)+${b}\left(\frac{${c}}4\right)-${t}=${a * s / 4}+${b * c / 4}-${t}=${a * s / 4 + b * c / 4 - t}`),
      };
    },
  },
  {
    id: 'trig-point', title: 'Ratios from a point', remember: '$r=\\sqrt{x^2+y^2}$, $\\sin\\theta=\\frac yr$, $\\cos\\theta=\\frac xr$, $\\tan\\theta=\\frac yx$. Sketch the point first so you know the quadrant.',
    video: clip('OQx4XQWEsB8', 'x, y, r and which ratios are positive', 255, 490),
    book: [q(299, '1', 653), q(299, '2', 653), q(338, '4', 661)], more: [q(304, '11', 657), q(338, '5', 661)],
    ask: (n) => {
      const [a, b, r] = triples[n % 6], quadrant = 2 + n % 3, flip = n >= 6, size = flip ? [b, a] : [a, b], x = size[0] * (quadrant === 4 ? 1 : -1), y = size[1] * (quadrant === 2 ? 1 : -1), angle = Math.round((Math.atan2(y, x) / rad + 360) % 360);
      return {
        prompt: `${m`(${x},${y})`} is on the terminal arm of ${m`\theta`}. Which quadrant is it in? Find ${m`\sin\theta`}, ${m`\cos\theta`}, and ${m`\theta`} to the nearest degree, from ${m`0^\circ`} to ${m`360^\circ`}.`,
        parts: [{ label: 'Quadrant', value: quadrant }, { label: '$\\sin\\theta=$', value: y / r }, { label: '$\\cos\\theta=$', value: x / r }, { label: '$\\theta$ (degrees)', value: angle }],
        solution: lines(m`r=\sqrt{${x * x}+${y * y}}=${r}`, m`\sin\theta=\frac{${y}}{${r}},\quad \cos\theta=\frac{${x}}{${r}}`, `The related acute angle is ${m`\tan^{-1}\left(\frac{${size[1]}}{${size[0]}}\right)\approx ${Math.round(Math.atan2(size[1], size[0]) / rad)}^\circ`}. In quadrant ${quadrant} that gives ${m`\theta\approx ${angle}^\circ`}.`),
      };
    },
  },
  {
    id: 'trig-two', title: 'Finding both angles', remember: 'Find the related acute angle $\\beta$ from the positive ratio. Then use the sign to pick two quadrants: $180^\\circ-\\beta$, $180^\\circ+\\beta$ or $360^\\circ-\\beta$.',
    video: { id: 'Rkpfy2R2d2M', title: 'Both angles for one cosine value', author: 'Mathispower4u', seconds: 269 },
    book: [q(300, '8', 655), q(304, '12', 657)], more: [q(304, '10', 657)],
    ask: (n) => {
      const fn = (['sin', 'cos', 'tan'] as const)[n % 3], beta = 17 + 5 * n, minus = n % 2 === 0, value = Number(((minus ? -1 : 1) * Math[fn](beta * rad)).toFixed(4));
      const pair = fn === 'sin' ? (minus ? [180 + beta, 360 - beta] : [beta, 180 - beta]) : fn === 'cos' ? (minus ? [180 - beta, 180 + beta] : [beta, 360 - beta]) : minus ? [180 - beta, 360 - beta] : [beta, 180 + beta];
      return {
        prompt: `Find both angles from ${m`0^\circ`} to ${m`360^\circ`} where ${m`${tex(fn)}\theta=${value}`}. Round to the nearest degree.`,
        parts: [{ label: '$\\theta=$', value: pair[0] }, { label: 'or $\\theta=$', value: pair[1] }], anyOrder: true,
        solution: lines(m`\beta=${tex(fn)}^{-1}(${Math.abs(value)})\approx ${beta}^\circ`, `${fn === 'sin' ? 'Sine' : fn === 'cos' ? 'Cosine' : 'Tangent'} is ${minus ? 'negative' : 'positive'} in quadrants ${{ sin: minus ? '3 and 4' : '1 and 2', cos: minus ? '2 and 3' : '1 and 4', tan: minus ? '2 and 4' : '1 and 3' }[fn]}.`, m`\theta\approx ${pair[0]}^\circ\text{ or }${pair[1]}^\circ`),
      };
    },
  },
  {
    id: 'trig-identity', title: 'Trig identities', remember: 'Change everything to $\\sin$ and $\\cos$, and watch for $\\sin^2\\theta+\\cos^2\\theta=1$. In a proof, work on one side at a time and never move terms across.',
    video: clip('91O3vKGigDE', 'Proving three identities', 515, 796),
    book: [q(310, '2', 657), q(310, '5', 657), q(310, '8', 658)], more: [q(310, '3', 657), q(310, '7', 658)],
    ask: (n) => ({
      prompt: `Simplify $${simplify[n][0]}$.`,
      parts: [{ label: 'It equals', options: ['1', 'sin θ', 'cos θ', 'tan θ', 'sec θ', 'sin² θ', 'cos² θ'], value: simplify[n][1] }],
      solution: `$${simplify[n][2]}$`,
    }),
  },
] };

export const triangles: LessonCheck = { ...nelson, skills: [
  {
    id: 'sine-law', title: 'The sine law', remember: '$\\frac{a}{\\sin A}=\\frac{b}{\\sin B}$. Use it when you know a side and the angle across from it.',
    video: clip('KQ5j4Tl_mWA', 'Finding an angle with the sine law', 820, 1143),
    book: [q(318, '1', 659), q(318, '4', 659), q(319, '6', 659), q(319, '7', 659)], more: [q(339, '9', 661)],
    ask: (n) => {
      const A = 41 + 3 * n, a = 14 + n;
      if (n % 2) {
        const b = a - 3 - n % 4, B = Math.round(Math.asin(b * sin(A) / a) / rad);
        return {
          prompt: `In triangle ${m`ABC`}, ${m`A=${A}^\circ`}, ${m`a=${a}`} cm and ${m`b=${b}`} cm. Find angle ${m`B`} to the nearest degree.`,
          parts: [{ label: '$B$ (degrees)', value: B }],
          solution: lines(m`\sin B=\frac{${b}\sin ${A}^\circ}{${a}}`, m`B\approx ${B}^\circ`, `${m`a`} is longer than ${m`b`}, so ${m`B`} must be smaller than ${m`A`} and there is only one answer.`),
        };
      }
      const B = 35 + 2 * n, b = round1(a * sin(B) / sin(A));
      return {
        prompt: `In triangle ${m`ABC`}, ${m`A=${A}^\circ`}, ${m`B=${B}^\circ`} and ${m`a=${a}`} cm. Find ${m`b`} to one decimal place.`,
        parts: [{ label: '$b$ (cm)', value: b }],
        solution: lines(m`\frac{b}{\sin ${B}^\circ}=\frac{${a}}{\sin ${A}^\circ}`, m`b=\frac{${a}\sin ${B}^\circ}{\sin ${A}^\circ}\approx ${b}`),
      };
    },
  },
  {
    id: 'cosine-side', title: 'Cosine law: finding a side', remember: '$a^2=b^2+c^2-2bc\\cos A$. Use it when the known angle is between the two known sides. Don’t forget the square root at the end.',
    video: clip('-2wLuC6qY58', 'Finding a side with the cosine law', 456, 662),
    book: [q(325, '1', 660), q(326, '6', 660)], more: [q(326, '4', 660)],
    ask: (n) => {
      const A = 48 + 7 * n, b = 7 + n % 5, c = 10 + n, square = b * b + c * c - 2 * b * c * cos(A), a = round1(Math.sqrt(square));
      return {
        prompt: `In triangle ${m`ABC`}, ${m`b=${b}`} cm, ${m`c=${c}`} cm and ${m`A=${A}^\circ`}. Find ${m`a`} to one decimal place.`,
        parts: [{ label: '$a$ (cm)', value: a }],
        solution: lines(m`a^2=${b}^2+${c}^2-2(${b})(${c})\cos ${A}^\circ\approx ${round2(square)}`, m`a\approx ${a}`, A > 90 ? 'The angle is bigger than 90°, so its cosine is negative and the last part adds.' : 'Work out the whole last part before you subtract it.'),
      };
    },
  },
  {
    id: 'cosine-angle', title: 'Cosine law: finding an angle', remember: 'With three sides, $\\cos A=\\frac{b^2+c^2-a^2}{2bc}$. The side across from the angle is the one you subtract. A negative answer means an angle over 90°.',
    video: clip('-2wLuC6qY58', 'Finding an angle with the cosine law', 662, 955),
    book: [q(325, '2', 660), q(326, '3', 660), q(326, '5', 660)], more: [q(326, '4', 660)],
    ask: (n) => {
      const b = 6 + n % 4, c = 8 + n % 5, a = n % 2 ? b + c - 3 : c + 1 - n % 3, top = b * b + c * c - a * a, A = Math.round(Math.acos(top / (2 * b * c)) / rad);
      return {
        prompt: `A triangle has sides ${m`a=${a}`}, ${m`b=${b}`} and ${m`c=${c}`}. Find angle ${m`A`} to the nearest degree.`,
        parts: [{ label: '$A$ (degrees)', value: A }],
        solution: lines(m`\cos A=\frac{${b}^2+${c}^2-${a}^2}{2(${b})(${c})}=\frac{${top}}{${2 * b * c}}`, m`A\approx ${A}^\circ`),
      };
    },
  },
  {
    id: 'sine-ambiguous', title: 'How many triangles?', remember: 'With an angle and two sides, find $h=b\\sin A$. If $a<h$: none. If $a=h$: one. If $h<a<b$: two. If $a\\ge b$: one.',
    video: clip('AKyb4Y4k0ks', 'When there can be two triangles', 0, 325),
    book: [q(318, '2', 659), q(318, '3', 659), q(318, '5', 659)], more: [q(339, '8', 661)],
    ask: (n) => {
      const A = 31 + 3 * n, b = 12 + n % 5, h = b * sin(A), kind = n % 3, a = kind === 0 ? Math.floor(h) - 1 : kind === 1 ? round1((h + b) / 2) : b + 2, count = kind === 0 ? 0 : kind === 1 ? 2 : 1;
      return {
        prompt: `In triangle ${m`ABC`}, ${m`A=${A}^\circ`}, ${m`a=${a}`} cm and ${m`b=${b}`} cm. Find ${m`h=b\sin A`} to one decimal place. How many triangles are possible?`,
        parts: [{ label: '$h$ (cm)', value: round1(h) }, { label: 'Triangles', value: count }],
        solution: lines(m`h=${b}\sin ${A}^\circ\approx ${round1(h)}`, count === 0 ? `${m`a=${a}`} is shorter than ${m`h`}, so it can’t reach the other side.` : count === 2 ? `${m`a=${a}`} is longer than ${m`h`} but shorter than ${m`b`}, so it can swing to two places.` : `${m`a=${a}`} is longer than ${m`b`}, so there is only one place it can go.`),
      };
    },
  },
] };

/** Mixed reviews reuse skills from the unit lessons, with different numbers. */
const mix = (from: LessonCheck[], ...ids: string[]): LessonCheck => ({
  ...nelson,
  skills: ids.map((id): Skill => { const found = from.flatMap(({ skills }) => skills).find((skill) => skill.id === id)!; return { ...found, ask: (n) => found.ask((n + 7) % 12) }; }),
});
export const unit6Review = mix([sinCos, interpreting, transformations, sketching, equation, modelling, solving], 'sin-read', 'real-graph', 'trig-shift', 'trig-range', 'start-point', 'eq-graph', 'build-wheel', 'model-time');
export const examTwo = mix([exponents, exponential, trigRatios, triangles, equation, solving], 'exp-negative', 'exp-graph', 'exp-build', 'exp-double', 'trig-two', 'trig-identity', 'cosine-angle', 'sine-ambiguous', 'eq-graph', 'model-value');
export const examOne = (functions: LessonCheck) => mix([functions, polynomials, rationals, quadratic, radicals], 'domain', 'mapping', 'inverse', 'factor-two', 'rational-simplify', 'rational-add', 'quad-vertex', 'quad-formula', 'radical-multiply', 'line-parabola');
