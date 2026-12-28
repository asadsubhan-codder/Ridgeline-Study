import type { Problem } from './content';

type Exercise = (n: number) => Problem;
const m = (parts: TemplateStringsArray, ...values: unknown[]) => `$${String.raw(parts, ...values)}$`;
const p = (prompt: string, ...lines: string[]): Problem => ({ prompt, solution: lines.join('\n') });

const trig: Exercise = (n) => {
  const a = n + 2;
  return n % 2 ? p(`At which angles in ${m`[0^\circ,360^\circ]`} does ${m`y=${a}\cos x`} cross its axis? What is the maximum?`,
    m`\cos x=0\text{ at }x=90^\circ,270^\circ`, m`\max y=${a}\cos(0^\circ)=${a}`)
    : p(`Evaluate ${m`y=${a}\sin x`} at ${m`30^\circ,90^\circ,180^\circ,270^\circ`}.`,
      m`\sin x=\tfrac12,1,0,-1\text{ at those angles}`, m`y=${a / 2},${a},0,-${a}\text{ respectively}`);
};
const interpret: Exercise = (n) => {
  const r = n + 4, centre = 2 * n + 10, quarter = n + 5;
  return n % 2 ? p(`A rider’s highest height is ${centre + r} m and lowest is ${centre - r} m. What is the wheel’s radius and centre height?`,
    m`r=\frac{${centre + r}-${centre - r}}2=${r}\,\mathrm m`, m`\text{centre}=\frac{${centre + r}+${centre - r}}2=${centre}\,\mathrm m`)
    : p(`A Ferris wheel of radius ${r} m has its centre ${centre} m above the ground and takes ${4 * quarter} s to turn. From the bottom, when does a rider first reach the centre height? What is the lowest height?`,
      m`t=\frac{${4 * quarter}}4=${quarter}\,\mathrm s`, m`h_{\min}=${centre}-${r}=${centre - r}\,\mathrm m`);
};
const inverse: Exercise = (n) => {
  const a = n + 2, b = n + 3;
  return n % 2 ? p(`An inverse takes an output ${m`y`} and returns ${m`\frac{y-${b}}{${a}}`} for ${m`y\ge ${2 * n + 5}`}. Reconstruct the original function and its domain.`,
    m`x=\frac{y-${b}}{${a}}\implies y=${a}x+${b}`, m`x\ge\frac{${2 * n + 5}-${b}}{${a}}=1`)
    : p(`Find the inverse of ${m`f(x)=${a}x+${b}`} on ${m`x\ge1`}. State its domain.`,
      m`x=${a}y+${b}\implies f^{-1}(x)=\frac{x-${b}}{${a}}`, m`f(1)=${a}+${b}=${a + b}\implies x\ge${a + b}\text{ for the inverse}`);
};
const transform: Exercise = (n) => {
  const a = n + 2, shift = n + 10, y = n + 4;
  return n % 2 ? p(`Start with cosine. Reflect it in its axis, stretch vertically by ${a}, halve its period, move it right ${m`${shift}^\circ`} and up ${y}. Write the equation.`,
    m`a=-${a},\ k=2,\ d=${shift}^\circ,\ c=${y}`, m`y=-${a}\cos\bigl(2(x-${shift}^\circ)\bigr)+${y}`)
    : p(`For ${m`y=-${a}\cos\bigl(2(x-${shift}^\circ)\bigr)+${y}`}, find the amplitude, period, phase shift, axis and range.`,
      m`\text{amplitude}=|-${a}|=${a}`, m`T=360^\circ/2=180^\circ`, m`\text{shift right }${shift}^\circ,\quad y=${y}\text{ is the axis}`, m`${y - a}\le y\le${y + a}`);
};
const sketch: Exercise = (n) => {
  const a = n + 2, d = n + 10;
  return n % 2 ? p(`A graph peaks at ${m`(${d}^\circ,${a + 3})`}, hits its axis at ${m`(${d + 45}^\circ,3)`}, then falls. Predict the next three key points in that cycle.`,
    'The first peak-to-axis move is a quarter cycle.', m`(${d + 90}^\circ,${3 - a}),\ (${d + 135}^\circ,3),\ (${d + 180}^\circ,${a + 3})`)
    : p(`Sketch one cycle of ${m`y=${a}\cos\bigl(2(x-${d}^\circ)\bigr)+3`} starting at its first listed peak ${m`x=${d}^\circ`}. Mark all five key points.`,
      m`T=180^\circ,\quad T/4=45^\circ`, m`(${d}^\circ,${a + 3}),\ (${d + 45}^\circ,3),\ (${d + 90}^\circ,${3 - a})`, m`(${d + 135}^\circ,3),\ (${d + 180}^\circ,${a + 3})`);
};
const equation: Exercise = (n) => {
  const d = n + 5;
  return n % 2 ? p(`A graph has a minimum at ${m`(${d}^\circ,${d - 4})`} and the next maximum at ${m`(${d + 60}^\circ,${d + 4})`}. Write a cosine equation starting at the minimum.`,
    m`T=2\cdot60^\circ=120^\circ,\quad k=3`, m`y=-4\cos\bigl(3(x-${d}^\circ)\bigr)+${d}`)
    : p(`Write a cosine equation for a graph with a peak at ${m`(${d}^\circ,${d + 4})`}, a minimum of ${d - 4}, and period ${m`120^\circ`}.`,
      m`a=4,\quad c=${d},\quad k=360^\circ/120^\circ=3`, m`y=4\cos\bigl(3(x-${d}^\circ)\bigr)+${d}`);
};
const factor: Exercise = (n) => {
  const a = n + 2, b = n + 3;
  return n % 2 ? p(`A monic quadratic has roots ${m`-${a}`} and ${m`${b}`}. Write it in standard form.`,
    m`f(x)=(x+${a})(x-${b})`, m`f(x)=x^2-x-${a * b}`)
    : p(`Factor ${m`x^2+${a + b}x+${a * b}`} and find its zeros.`, m`(x+${a})(x+${b})`, m`x=-${a}\quad\text{or}\quad x=-${b}`);
};
const model: Exercise = (n) => {
  const r = n + 4, h = n + 8, q = n + 6;
  return n % 2 ? p(`A buoy starts on its midline, rising. It reaches its highest height ${q} s later. The midline is ${h} m and the peak is ${h + r} m. Write a sine model using degree-mode angles.`,
    m`T=4(${q}),\quad a=${h + r}-${h}=${r}`, m`h(t)=${r}\sin\left(\frac{90}{${q}}t\right)+${h}`)
    : p(`A rider boards a wheel at the bottom. Its radius is ${r} m, its centre is ${h} m above ground, and one turn takes ${4 * q} s. Write a cosine height model using degree-mode angles.`,
      m`a=-${r},\quad c=${h},\quad k=\frac{360}{${4 * q}}=\frac{90}{${q}}`, m`h(t)=-${r}\cos\left(\frac{90}{${q}}t\right)+${h}`);
};
const rational: Exercise = (n) => {
  const a = n + 2;
  return n % 2 ? p(`Construct a rational expression that simplifies to ${m`x-${a}`} everywhere it is defined but has a hole at ${m`x=${a + 1}`}.`,
    m`\frac{(x-${a})(x-${a + 1})}{x-${a + 1}}=x-${a},\quad x\ne${a + 1}`, m`\text{Hole at }(${a + 1},1)`)
    : p(`Simplify ${m`\frac{x^2-${a ** 2}}{x-${a}}`}. Give its restriction and its hole.`,
      m`\frac{(x-${a})(x+${a})}{x-${a}}=x+${a},\quad x\ne${a}`, m`\text{Hole at }(${a},${2 * a})`);
};
const quadratic: Exercise = (n) => {
  const d = n + 3;
  return n % 2 ? p(`A parabola opens up, has vertex ${m`(${d},-9)`}, and passes through ${m`(${d + 1},-8)`}. Write its equation and find the zeros.`,
    m`-8=a(1)^2-9\implies a=1`, m`y=(x-${d})^2-9`, m`x=${d}-3=${d - 3}\quad\text{or}\quad x=${d}+3=${d + 3}`)
    : p(`Find the vertex, maximum and zeros of ${m`y=-(x-${d})^2+16`}.`,
      m`\text{Vertex }(${d},16)\text{ and maximum }16`, m`(x-${d})^2=16\implies x=${d - 4}\text{ or }${d + 4}`);
};
const solving: Exercise = (n) => {
  const k = 15 + 5 * n, a = n + 4, c = n + 8;
  return n % 2 ? p(`A wheel has height ${m`h(t)=-${a}\cos(${k}t)+${c}`} in degree mode. When does it first reach its peak, and how high is it?`,
    m`${k}t=180\implies t=\frac{180}{${k}}\,\mathrm s`, m`h=${c}+${a}=${c + a}\,\mathrm m`)
    : p(`During the first cycle, when is ${m`h(t)=-${a}\cos(${k}t)+${c}`} above ${c} m? Use degree mode.`,
      m`\cos(${k}t)<0\quad\text{when}\quad90<${k}t<270`, m`\frac{90}{${k}}<t<\frac{270}{${k}}\ \text{seconds}`);
};
const radical: Exercise = (n) => {
  const d = n + 2, c = n + 3;
  return n % 2 ? p(`For ${m`f(x)=2(x-${d})^2+${c}`} on ${m`x\le${d}`}, explain which square-root branch the inverse needs and find the inverse.`,
    m`x-${d}\le0\text{ on the original domain}`, m`f^{-1}(x)=${d}-\sqrt{\frac{x-${c}}2},\quad x\ge${c}`)
    : p(`Find the inverse of ${m`f(x)=2(x-${d})^2+${c}`} on ${m`x\ge${d}`}. State the inverse domain.`,
      m`y-${d}=+\sqrt{\frac{x-${c}}2}\text{ after swapping }x,y`, m`f^{-1}(x)=${d}+\sqrt{\frac{x-${c}}2},\quad x\ge${c}`);
};
const exponent: Exercise = (n) => n % 2 ? p(`An increasing exponential has asymptote ${m`y=${n + 4}`}, base ${m`3`}, and goes through ${m`(0,${n + 7})`}. Find its equation.`,
  m`f(0)=a\cdot 3^0+${n + 4}=${n + 7}\implies a=3`, m`f(x)=3\cdot3^x+${n + 4}`)
  : p(`For ${m`f(x)=-2\cdot3^x+${n + 4}`}, give the asymptote, range, intercept and direction.`,
    m`\text{Asymptote }y=${n + 4};\quad y<${n + 4}`, m`f(0)=${n + 2}`, 'It decreases because the growing term has a negative coefficient.');
const growth: Exercise = (n) => n % 2 ? p(`A colony doubles every ${n + 3} h and contains ${8 * (n + 5)} cells after three doubling periods. How many cells did it start with? Write a model.`,
  m`N_0=\frac{${8 * (n + 5)}}{2^3}=${n + 5}`, m`N(t)=${n + 5}\cdot 2^{t/${n + 3}}`)
  : p(`A sample starts with ${8 * (n + 5)} g and halves every ${n + 3} h. Write a model and find when ${n + 5} g remains.`,
    m`m(t)=${8 * (n + 5)}\left(\frac12\right)^{t/${n + 3}}`, m`\frac{${n + 5}}{${8 * (n + 5)}}=\left(\frac12\right)^3\implies t=${3 * (n + 3)}\,\mathrm h`);
const angleCases = [
  ['\\sin\\theta=\\frac12', 30, 150], ['\\cos\\theta=-\\frac12', 120, 240], ['\\tan\\theta=-1', 135, 315],
  ['\\sin\\theta=-\\frac{\\sqrt3}2', 240, 300], ['\\cos\\theta=\\frac{\\sqrt2}2', 45, 315],
  ['\\tan\\theta=\\sqrt3', 60, 240], ['\\sin\\theta=-\\frac12', 210, 330],
] as const;
const angles: Exercise = (n) => {
  const [equation, a, b] = angleCases[n % angleCases.length];
  return n % 2 ? p(`One solution of ${m`${equation}`} is ${m`${b}^\circ`}. Find the other solution in one full turn and name its quadrant.`,
    m`\theta=${a}^\circ\text{ in quadrant }${Math.floor(a / 90) + 1}`)
    : p(`Solve ${m`${equation}`} for ${m`0^\circ\le\theta\le360^\circ`}. Give all solutions.`, m`\theta=${a}^\circ,${b}^\circ`);
};
const triangles: Exercise = (n) => {
  const a = 2 * (n + 2), b = 3 * (n + 2), variant = Math.floor(n / 2) % 3;
  const radicand = [7, 13, 19][variant], degrees = [60, 90, 120][variant];
  return n % 2 ? p(`A triangle has sides ${a} cm, ${b} cm and ${m`${n + 2}\sqrt{${radicand}}`} cm. Find the angle between the first two sides.`,
    m`\cos C=\frac{${a}^2+${b}^2-${radicand * (n + 2) ** 2}}{2(${a})(${b})}=${['\\frac12', '0', '-\\frac12'][variant]}`, m`C=${degrees}^\circ`)
    : p(`A triangle has sides ${a} cm and ${b} cm with an included angle of ${m`60^\circ`}. Find the opposite side exactly.`,
      m`c^2=${a}^2+${b}^2-2(${a})(${b})\cos60^\circ=${7 * (n + 2) ** 2}`, m`c=${n + 2}\sqrt7\,\mathrm{cm}`);
};

const mix = (pool: Exercise[], count = pool.length): Exercise => (n) => {
  const questions = Array.from({ length: count }, (_, i) => pool[(n + i) % pool.length](n + i * 2));
  return p(questions.map((item, i) => `${i + 1}. ${item.prompt}`).join('\n'), ...questions.map((item, i) => `${i + 1}.\n${item.solution}`));
};

export const mathExercises: Record<string, Exercise> = {
  'mcr-00-start-check': mix([factor, inverse, rational, quadratic, radical, exponent, growth, angles, triangles]),
  'mcr-02-sin-cos': trig, 'mcr-03-interpreting': interpret, 'mcr-04-review-u1': inverse,
  'mcr-05-transformations': transform, 'mcr-06-sketching': sketch, 'mcr-07-equation': equation,
  'mcr-08-review-u2a': factor, 'mcr-09-modelling': model, 'mcr-10-review-u2b': rational,
  'mcr-11-review-u3a': quadratic, 'mcr-12-solving': solving, 'mcr-13-review-u3b': radical,
  'mcr-14-review-u4a': exponent, 'mcr-15-review-u4b': growth, 'mcr-16-review-u5a': angles,
  'mcr-17-review-u5b': triangles, 'mcr-18-review-u6': mix([interpret, sketch, equation, solving, transform], 2),
  'mcr-19-exam-1': mix([inverse, rational, quadratic, factor, radical], 3),
  'mcr-20-exam-2': mix([growth, triangles, solving, equation, angles], 3),
};
