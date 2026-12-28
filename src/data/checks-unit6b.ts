import { lines, m, nelson, plus, q, type LessonCheck, type Skill } from './check-kit';

const clip = (id: string, title: string, start: number, end: number, author = 'JensenMath'): Skill['video'] => ({ id, title, author, start, end, seconds: end - start });
const sketchLesson = 'dPNcPTnmuZw', equationLesson = '_ZcxZozR31M', problemLesson = 'vA9cXLhgRz8', wheelLesson = 'KOOORDz_AYw';
const teacher = 'The Organic Chemistry Tutor';
export const round2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100 || 0;
const rad = Math.PI / 180;
const sin = (degrees: number) => Math.sin(degrees * rad), cos = (degrees: number) => Math.cos(degrees * rad);
const nice = (value: number) => { const near = Math.round(value); return Math.abs(value - near) < 1e-9 ? near || 0 : value; };
export const tex = (fn: 'sin' | 'cos' | 'tan') => `\\${fn}`;
const lead = (a: number) => a === 1 ? '' : a === -1 ? '-' : `${a}`;
/** a sin(k(x - d)) + c in LaTeX. */
export function wave(fn: 'sin' | 'cos', a: number, k: number, d: number, c: number, v = 'x') {
  const inside = d === 0 ? `${k === 1 ? '' : k}${v}` : `${v}${plus(-d)}^\\circ`;
  const body = d === 0 ? (k === 1 ? ` ${inside}` : `(${inside})`) : k === 1 ? `(${inside})` : `\\bigl(${k}(${inside})\\bigr)`;
  return `${lead(a)}\\${fn}${body}${c === 0 ? '' : plus(c)}`;
}
const timed = (fn: 'sin' | 'cos', a: number, k: number, c: number, d = 0) => `${lead(a)}\\${fn}\\bigl(${k}${d === 0 ? 't' : `(t${plus(-d)})`}\\bigr)^\\circ${c === 0 ? '' : plus(c)}`;
const degreeNote = 'Your calculator must be in degree mode. Check: $\\sin 30$ should give 0.5.';

export const sinCos: LessonCheck = { ...nelson, skills: [
  {
    id: 'sin-key', title: 'Key points of sine and cosine', remember: 'Every 90° the graphs hit a key point. Sine goes 0, 1, 0, -1, 0. Cosine goes 1, 0, -1, 0, 1. Then they repeat every 360°.',
    video: clip('l1zog6IP9LA', 'Graphing y = cos x and comparing it with sine', 711, 951),
    book: [q(363, '7', 664), q(363, '2b', 664), q(364, '9d and e', 664)], more: [q(364, '10', 664)],
    ask: (n) => {
      const fn = n % 2 ? 'cos' : 'sin', at = 90 * (5 + n), f = fn === 'sin' ? sin : cos;
      const base = fn === 'sin' ? 90 : 0, next = base + 360 * (Math.floor((at - base) / 360) + 1);
      return {
        prompt: `Without a calculator, find ${m`${tex(fn)} ${at}^\circ`}. Then find the first ${m`x`} after ${m`${at}^\circ`} where ${m`y=${tex(fn)} x`} is at its highest.`,
        parts: [{ label: `$\\${fn} ${at}^\\circ=$`, value: nice(f(at)) }, { label: 'Next high point (°)', value: next }],
        solution: lines(`Take away 360° until the angle is under 360°: ${m`${at}^\circ\to ${at % 360}^\circ`}.`, m`${tex(fn)} ${at % 360}^\circ=${nice(f(at))}`, `${fn === 'sin' ? 'Sine' : 'Cosine'} is highest at ${base}°, then every 360° after that: ${next}°.`),
      };
    },
  },
  {
    id: 'sin-evaluate', title: 'Working out a value', remember: `Work inside the brackets first, then take sine or cosine, multiply, and add last. ${degreeNote}`,
    video: { id: '5psyoEDqVhA', title: 'Sine, cosine and degree mode on a calculator', author: 'Science Made Simple', seconds: 178 },
    book: [q(363, '2a', 664), q(364, '9a to c', 664), q(404, '5c', 670)], more: [q(376, '3c', 666), q(406, '4c', 670)],
    ask: (n) => {
      const fn = n % 2 ? 'sin' : 'cos', a = 2 + n % 4, k = 2 + n % 3, c = 1 + n % 5, x = 20 + 5 * n, ratio = (fn === 'sin' ? sin : cos)(k * x);
      return {
        prompt: `${m`f(x)=${wave(fn, a, k, 0, c)}`}. Find ${m`f(${x}^\circ)`} to two decimal places.`,
        parts: [{ label: `$f(${x}^\\circ)=$`, value: round2(a * ratio + c) }],
        solution: lines(m`${k}\times ${x}^\circ=${k * x}^\circ`, m`${tex(fn)} ${k * x}^\circ\approx ${round2(ratio * 100) / 100}`, m`${a}${tex(fn)} ${k * x}^\circ+${c}\approx ${round2(a * ratio + c)}`, degreeNote),
      };
    },
  },
  {
    id: 'sin-read', title: 'Amplitude, period and axis from an equation', remember: 'In $y=a\\sin(kx)+c$: the amplitude is $a$ without its sign, the period is $\\frac{360^\\circ}{k}$, and the axis is $y=c$.',
    video: clip(sketchLesson, 'What a, k, d and c do to the graph', 0, 255),
    book: [q(363, '1', 664), q(363, '8', 664), q(379, '2a to c', 666)], more: [q(404, '5a', 670), q(376, '3a', 666)],
    ask: (n) => {
      const k = [2, 3, 4, 5, 6, 8, .5][n % 7], a = 2 + n % 5, c = n % 2 ? 1 + n : -(1 + n), fn = n % 2 ? 'cos' : 'sin';
      return {
        prompt: `State the amplitude, period and axis of ${m`y=${wave(fn, n % 3 ? a : -a, k, 0, c)}`}.`,
        parts: [{ label: 'Amplitude', value: a }, { label: 'Period (°)', value: 360 / k }, { label: 'Axis $y=$', value: c }],
        solution: lines(`Amplitude is a distance, so drop any minus sign: ${a}.`, m`\text{Period}=\frac{360^\circ}{${k}}=${360 / k}^\circ`, m`\text{Axis: }y=${c}`),
      };
    },
  },
  {
    id: 'sin-rotate', title: 'Rotating a point around a circle', remember: 'Start at $(r,0)$ and turn by $\\theta$. You land on $(r\\cos\\theta,\\ r\\sin\\theta)$. Cosine gives $x$, sine gives $y$.',
    video: clip('OQx4XQWEsB8', 'Sine and cosine as x, y and r on a circle', 255, 352),
    book: [q(363, '4', 664), q(364, '11', 664), q(376, '4', 666)], more: [q(404, '7', 670), q(406, '3', 670)],
    ask: (n) => {
      const r = 2 + n % 6, t = [40, 75, 110, 155, 200, 245, 290, 335, 20, 130, 215, 310][n];
      return {
        prompt: `The point ${m`(${r},0)`} is rotated ${t}° about ${m`(0,0)`}. Where does it land? Use two decimal places.`,
        parts: [{ label: '$x=$', value: round2(r * cos(t)) }, { label: '$y=$', value: round2(r * sin(t)) }],
        solution: lines(m`x=${r}\cos ${t}^\circ\approx ${round2(r * cos(t))}`, m`y=${r}\sin ${t}^\circ\approx ${round2(r * sin(t))}`),
      };
    },
  },
] };

export const interpreting: LessonCheck = { ...nelson, skills: [
  {
    id: 'real-graph', title: 'What a real graph is telling you', remember: 'Axis: the middle or resting position. Amplitude: how far it goes from the middle. Period: the time for one full back-and-forth or one full turn.',
    video: { id: '7q9eHwP2Smw', title: 'A Ferris wheel graph, explained', author: 'Khan Academy', seconds: 334 },
    book: [q(370, '1a to d', 664), q(371, '4a to c', 665), q(371, '5', 665)], more: [q(373, '13a to d', 666), q(376, '5a to d', 666)],
    ask: (n) => {
      const near = 1 + n % 4, amp = 2 + n % 5, t = 1 + n, half = 2 + n % 3;
      return {
        prompt: `A sensor tracks how far a child on a swing is from a wall. The child is farthest, ${near + 2 * amp} m, at ${t} s, and next closest, ${near} m, at ${t + half} s. Find the resting distance from the wall, the amplitude and the time for one full swing.`,
        parts: [{ label: 'Resting distance (m)', value: near + amp }, { label: 'Amplitude (m)', value: amp }, { label: 'Full swing (s)', value: 2 * half }],
        solution: lines(m`\text{Middle}=\frac{${near + 2 * amp}+${near}}{2}=${near + amp}\text{ m}`, m`\text{Amplitude}=${near + 2 * amp}-${near + amp}=${amp}\text{ m}`, `Farthest to closest is half a swing, so a full swing takes ${m`2(${half})=${2 * half}`} s.`),
      };
    },
  },
  {
    id: 'model-read', title: 'What the equation is telling you', remember: 'In $h(t)=a\\sin(kt)^\\circ+c$: $a$ is the radius, $c$ is the height of the centre, and one turn takes $\\frac{360}{k}$. Highest is $c+a$ and lowest is $c-a$.',
    video: clip(problemLesson, 'Reading a Ferris wheel equation', 0, 222),
    book: [q(372, '10b to e', 665), q(372, '11b to d', 665), q(373, '12b to e', 666)], more: [q(404, '6a to d', 670), q(385, '9', 668)],
    ask: (n) => {
      const k = [6, 9, 12, 18, 20, 24, 30, 36, 40, 45, 60, 72][n], r = 3 + n % 5, c = r + 1 + n % 3;
      return {
        prompt: `A basket on a water wheel has height ${m`h(t)=${timed('sin', r, k, c)}`} metres after ${m`t`} seconds. Find the radius of the wheel, the time for one turn and the greatest height.`,
        parts: [{ label: 'Radius (m)', value: r }, { label: 'One turn (s)', value: 360 / k }, { label: 'Greatest height (m)', value: r + c }],
        solution: lines(`The radius is the amplitude: ${r} m.`, m`\text{One turn}=\frac{360}{${k}}=${360 / k}\text{ s}`, m`\text{Greatest height}=${c}+${r}=${r + c}\text{ m}`),
      };
    },
  },
  {
    id: 'wheel-speed', title: 'How fast a point is moving', remember: 'In one period, a point on a wheel travels once around the circle. Speed is $\\frac{2\\pi r}{\\text{period}}$, and $r$ is the amplitude.',
    note: 'This clip shows how to read the radius and the period. The speed step is in the box above.',
    video: clip('7q9eHwP2Smw', 'Finding the radius and the period', 200, 326, 'Khan Academy'),
    book: [q(371, '4d', 665), q(370, '2', 664), q(404, '4e', 670)], more: [q(376, '5e', 666)],
    ask: (n) => {
      const r = 2 + n, period = [8, 10, 12, 16, 20][n % 5], low = 1 + n % 2;
      return {
        prompt: `A point on a wheel moves between ${low} m and ${low + 2 * r} m high and takes ${period} s to go around once. Find the wheel’s radius, then the speed of the point to two decimal places.`,
        parts: [{ label: 'Radius (m)', value: r }, { label: 'Speed (m/s)', value: round2(2 * Math.PI * r / period) }],
        solution: lines(m`r=\frac{${low + 2 * r}-${low}}{2}=${r}`, m`\text{Speed}=\frac{2\pi(${r})}{${period}}\approx ${round2(2 * Math.PI * r / period)}\text{ m/s}`),
      };
    },
  },
] };

export const transformations: LessonCheck = { ...nelson, skills: [
  {
    id: 'trig-name', title: 'Naming the transformations', remember: 'Outside: $a$ stretches up and down (a minus flips it) and $c$ moves it up or down. Inside: $k$ squeezes sideways by $\\frac1k$, and $(x-d)$ moves it right by $d$.',
    video: clip(sketchLesson, 'What a, k, d and c do to the graph', 0, 255),
    book: [q(379, '1', 666), q(383, '1', 667), q(384, '4', 667)], more: [q(379, '3', 666), q(384, '7a to d', 667)],
    ask: (n) => {
      const a = 2 + n % 5, k = 2 + n % 4, d = 10 * (1 + n), c = 1 + n % 6, right = n % 2 === 0, up = n % 3 !== 0, fn = n % 2 ? 'sin' : 'cos';
      return {
        prompt: `Describe how ${m`y=${tex(fn)} x`} becomes ${m`y=${wave(fn, -a, k, right ? d : -d, up ? c : -c)}`}.`,
        parts: [{ label: 'Vertical stretch by', value: a }, { label: 'Flipped in the', options: ['x-axis', 'y-axis', 'neither'], value: 'x-axis' }, { label: 'Horizontal factor', value: 1 / k }, { label: 'Degrees moved sideways', value: d }, { label: 'Direction', options: ['left', 'right'], value: right ? 'right' : 'left' }, { label: 'Up or down', options: ['up', 'down'], value: up ? 'up' : 'down' }],
        solution: lines(`${m`a=-${a}`}: stretched vertically by ${a} and flipped in the ${m`x`}-axis.`, `${m`k=${k}`}: horizontal compression by ${m`\frac1{${k}}`}.`, `${m`x${plus(right ? -d : d)}^\circ`} means ${d}° ${right ? 'right' : 'left'}. The sign inside is the opposite of the way it moves.`, `${m`c=${up ? c : -c}`}: ${c} ${up ? 'up' : 'down'}.`),
      };
    },
  },
  {
    id: 'trig-period', title: 'Period, amplitude and domain for a few cycles', remember: 'The period is $\\frac{360^\\circ}{k}$. For several cycles, multiply the period by the number of cycles to see where the graph ends.',
    video: clip(sketchLesson, 'Finding the period and amplitude of an example', 683, 780),
    book: [q(383, '2', 667), q(384, '6', 667), q(379, '2a to c', 666)], more: [q(385, '9', 668), q(385, '10', 668)],
    ask: (n) => {
      const k = [2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, .5][n], a = 3 + n % 5, c = 2 + n % 4, cycles = 2 + n % 3;
      return {
        prompt: `${m`y=${wave(n % 2 ? 'sin' : 'cos', a, k, 0, c)}`} starts at ${m`x=0^\circ`} and makes ${cycles} full cycles. Find its period and the ${m`x`}-value where it ends.`,
        parts: [{ label: 'Period (°)', value: 360 / k }, { label: 'Ends at (°)', value: cycles * 360 / k }],
        solution: lines(m`\text{Period}=\frac{360^\circ}{${k}}=${360 / k}^\circ`, m`${cycles}\times ${360 / k}^\circ=${cycles * 360 / k}^\circ`, m`0^\circ\le x\le ${cycles * 360 / k}^\circ`),
      };
    },
  },
  {
    id: 'trig-shift', title: 'Factoring to find the sideways move', remember: 'Take $k$ out of the bracket first. $\\sin(2x-60^\\circ)=\\sin\\bigl(2(x-30^\\circ)\\bigr)$ moves 30° right, not 60°.',
    note: 'In this example the bracket is already factored. If yours isn’t, factor $k$ out first.',
    video: clip(sketchLesson, 'An example with k and d together', 780, 951),
    book: [q(379, '2d', 666), q(384, '5', 667), q(384, '7e', 668)], more: [q(385, '12', 668)],
    ask: (n) => {
      const k = 2 + n % 4, d = 10 * (1 + n), right = n % 2 === 0;
      return {
        prompt: `How far, and which way, is ${m`y=\cos(${k}x${right ? '-' : '+'}${k * d}^\circ)`} moved sideways compared with ${m`y=\cos(${k}x)`}?`,
        parts: [{ label: 'Degrees', value: d }, { label: 'Direction', options: ['left', 'right'], value: right ? 'right' : 'left' }],
        solution: lines(`Take out ${m`k=${k}`}: ${m`\cos\bigl(${k}(x${right ? '-' : '+'}${d}^\circ)\bigr)`}.`, `The graph moves ${d}° ${right ? 'right' : 'left'}. ${k * d}° is the most common wrong answer.`),
      };
    },
  },
  {
    id: 'trig-range', title: 'Range without graphing', remember: 'Lowest is $c-|a|$ and highest is $c+|a|$. $k$, $d$ and a minus sign on $a$ don’t change the range.',
    video: { id: 'FMWd8yXCMTw', title: 'Highest and lowest values from the equation', author: 'Patrick J', seconds: 214 },
    book: [q(405, '10', 670), q(404, '5a', 670), q(406, '4b to d', 670)], more: [q(376, '3a', 666)],
    ask: (n) => {
      const a = 2 + n % 7, k = 2 + n % 3, d = 15 * (1 + n % 4), c = n % 2 ? 1 + n : -(2 + n);
      return {
        prompt: `State the range of ${m`y=${wave(n % 2 ? 'cos' : 'sin', n % 3 ? -a : a, k, d, c)}`}.`,
        parts: [{ label: 'From $y=$', value: c - a }, { label: 'to $y=$', value: c + a }],
        solution: lines(m`\text{Lowest}=${c}-${a}=${c - a}`, m`\text{Highest}=${c}+${a}=${c + a}`, m`${c - a}\le y\le ${c + a}`),
      };
    },
  },
] };

export const sketching: LessonCheck = { ...nelson, skills: [
  {
    id: 'five-points', title: 'The five key points', remember: 'Split one period into four equal steps. The graph goes middle, high, middle, low, middle for sine, and high, middle, low, middle, high for cosine.',
    video: clip(sketchLesson, 'Graphing y = 2 sin x + 1', 486, 780),
    book: [q(384, '7a to d', 667), q(405, '9a', 670), q(364, '12', 664)], more: [q(363, '3a', 664)],
    ask: (n) => {
      const k = [2, 3, 4, 5, 6, 9][n % 6], fn = n % 2 ? 'cos' : 'sin', a = 2 + n % 5, c = 1 + n % 4 + (n > 5 ? 3 : 0), step = 90 / k;
      const low = fn === 'sin' ? 3 * step : 2 * step;
      return {
        prompt: `You’re sketching ${m`y=${wave(fn, a, k, 0, c)}`} from ${m`x=0^\circ`}. How many degrees apart are the key points, and where is the first lowest point?`,
        parts: [{ label: 'Step (°)', value: step }, { label: 'Lowest point $x=$', value: low }, { label: '$y=$', value: c - a }],
        solution: lines(m`\text{Period}=\frac{360^\circ}{${k}}=${360 / k}^\circ,\quad \text{step}=\frac{${360 / k}^\circ}{4}=${step}^\circ`, fn === 'sin' ? `Sine goes middle, high, middle, low, so the low point is 3 steps in: ${low}°.` : `Cosine goes high, middle, low, so the low point is 2 steps in: ${low}°.`, m`y=${c}-${a}=${c - a}`),
      };
    },
  },
  {
    id: 'start-point', title: 'Sketching with a shift or a flip', remember: 'Find the key points without the shift, then add $d$ to every $x$. If $a$ is negative, highs and lows swap places.',
    video: clip(sketchLesson, 'Graphing a flipped, squeezed and shifted cosine', 780, 1113),
    book: [q(383, '3', 667), q(384, '7e', 668), q(406, '4a', 670)], more: [q(384, '7c', 667)],
    ask: (n) => {
      const k = 2 + n % 3, d = 10 * (1 + n), a = 2 + n % 4, c = 1 + n % 5, flipped = n % 2 === 0, half = 180 / k;
      return {
        prompt: `${m`y=${wave('cos', flipped ? -a : a, k, d, c)}`}. Find the first highest point with ${m`x\ge ${d}^\circ`}.`,
        parts: [{ label: '$x=$', value: flipped ? d + half : d }, { label: '$y=$', value: a + c }],
        solution: flipped
          ? lines(`Cosine normally starts high, but ${m`a=-${a}`} flips it, so it starts low at ${m`x=${d}^\circ`}.`, `The high point is half a period later: ${m`${d}^\circ+\frac{180^\circ}{${k}}=${d + half}^\circ`}.`, m`y=${c}+${a}=${a + c}`)
          : lines(`Cosine starts at its highest, and this one starts at ${m`x=${d}^\circ`}.`, m`y=${c}+${a}=${a + c}`),
      };
    },
  },
  {
    id: 'sketch-facts', title: 'Sketching from a description', remember: 'Draw the axis first, then lines one amplitude above and below. Mark the start, then place a key point every quarter of a period.',
    video: clip(equationLesson, 'Making a sketch from the facts', 1032, 1168),
    book: [q(404, '3', 669), q(406, '2', 670)], more: [q(370, '3', 665)],
    ask: (n) => {
      const quarter = 1 + n % 5, amp = 2 + n % 4, axis = n % 2 ? -(1 + n) : 1 + n, period = 4 * quarter;
      return {
        prompt: `A sinusoidal graph has period ${period}, amplitude ${amp} and axis ${m`y=${axis}`}. It starts at its lowest point when ${m`x=0`}. Find ${m`y`} when ${m`x=0`}, ${m`x=${quarter}`} and ${m`x=${2 * quarter + period}`}.`,
        parts: [{ label: `At $x=0$, $y=$`, value: axis - amp }, { label: `At $x=${quarter}$, $y=$`, value: axis }, { label: `At $x=${2 * quarter + period}$, $y=$`, value: axis + amp }],
        solution: lines(m`\text{Lowest}=${axis}-${amp}=${axis - amp}`, `${m`x=${quarter}`} is a quarter of a period, so it’s on the axis: ${axis}.`, `${m`x=${2 * quarter + period}`} is one period plus half a period, so it’s at the highest point: ${axis + amp}.`),
      };
    },
  },
] };

export const equation: LessonCheck = { ...nelson, skills: [
  {
    id: 'find-akc', title: 'Finding a, k and c', remember: '$a=\\frac{\\text{max}-\\text{min}}{2}$, $c=\\frac{\\text{max}+\\text{min}}{2}$ and $k=\\frac{360}{\\text{period}}$. Use cosine if it starts at a high point.',
    video: clip(equationLesson, 'From the highest point, lowest point and period', 1032, 1222),
    book: [q(391, '3', 668), q(392, '6', 668), q(392, '7', 668)], more: [q(385, '10a', 668)],
    ask: (n) => {
      const a = 2 + n % 6, c = a + 1 + n % 4, k = [2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20][n], low = n % 2 === 1;
      return {
        prompt: `A cosine function has period ${360 / k}°, ${low ? `a lowest point at ${m`(0^\circ,${c - a})`} and a highest value of ${c + a}` : `a highest point at ${m`(0^\circ,${c + a})`} and a lowest value of ${c - a}`}. Find ${m`a`}, ${m`k`} and ${m`c`} for ${m`y=a\cos(kx)+c`}.`,
        parts: [{ label: '$a=$', value: low ? -a : a }, { label: '$k=$', value: k }, { label: '$c=$', value: c }],
        solution: lines(m`\text{Amplitude}=\frac{${c + a}-${c - a}}{2}=${a}`, low ? `It starts at a low point, so cosine is flipped: ${m`a=-${a}`}.` : `It starts at a high point, just like cosine, so ${m`a=${a}`}.`, m`k=\frac{360}{${360 / k}}=${k}`, m`c=\frac{${c + a}+${c - a}}{2}=${c}`),
      };
    },
  },
  {
    id: 'eq-graph', title: 'Equation from a graph', remember: 'Read the highest value, the lowest value and the distance between two peaks. For cosine, $d$ is the $x$-value of any peak.',
    video: clip(equationLesson, 'Writing the equation of a graph', 413, 639),
    book: [q(391, '1', 668), q(391, '4a', 668), q(391, '4b', 668)], more: [q(401, '13a', 669)],
    ask: (n) => {
      const peak = 1 + n % 6, period = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24][n], a = 1 + n % 5, c = n % 2 ? -(2 + n) : 2 + n;
      return {
        prompt: `A sinusoidal graph has peaks at ${m`(${peak},${c + a})`} and ${m`(${peak + period},${c + a})`}, and its lowest value is ${c - a}. Write it as ${m`y=a\cos\bigl(k(x-d)\bigr)^\circ+c`} with ${m`a>0`} and ${m`d=${peak}`}.`,
        parts: [{ label: '$a=$', value: a }, { label: '$k=$', value: 360 / period }, { label: '$c=$', value: c }],
        solution: lines(m`a=\frac{${c + a}-(${c - a})}{2}=${a}`, m`\text{Period}=${peak + period}-${peak}=${period},\quad k=\frac{360}{${period}}=${360 / period}`, m`c=\frac{${c + a}+(${c - a})}{2}=${c}`),
      };
    },
  },
  {
    id: 'eq-table', title: 'Equation from a table', remember: 'Find the highest and lowest values in the table. High to next low is half a period. For cosine, $d$ is the $x$-value of a highest value.',
    video: clip(equationLesson, 'A second graph, with a sideways shift', 639, 879),
    book: [q(391, '2', 668), q(392, '5', 668)], more: [q(392, '8c and d', 668), q(393, '10b', 669)],
    ask: (n) => {
      const quarter = [15, 20, 30, 45, 60, 90][n % 6], start = quarter * (n % 2 ? 1 : 2), a = 2 + n % 4, c = 3 + n, k = 90 / quarter;
      const xs = [0, 1, 2, 3, 4].map((i) => start + i * quarter), ys = [c + a, c, c - a, c, c + a];
      return {
        prompt: `A sinusoidal function goes through ${xs.map((x, i) => m`(${x}^\circ,${ys[i]})`).join(', ')}. Write it as ${m`y=a\cos\bigl(k(x-d)\bigr)+c`} using the first point for ${m`d`}.`,
        parts: [{ label: '$a=$', value: a }, { label: '$k=$', value: k }, { label: '$d=$ (°)', value: start }, { label: '$c=$', value: c }],
        solution: lines(m`a=\frac{${c + a}-${c - a < 0 ? `(${c - a})` : c - a}}{2}=${a},\quad c=${c}`, m`\text{Period}=${xs[4]}^\circ-${xs[0]}^\circ=${4 * quarter}^\circ,\quad k=\frac{360}{${4 * quarter}}=${k}`, `The first highest value is at ${m`x=${start}^\circ`}, so ${m`d=${start}^\circ`}.`),
      };
    },
  },
] };

export const modelling: LessonCheck = { ...nelson, skills: [
  {
    id: 'build-wheel', title: 'Wheels that start at the bottom', remember: 'Starting at the lowest point means $h=-r\\cos(kt)^\\circ+c$. $r$ is the radius, $c$ is the height of the centre, and $k=\\frac{360}{\\text{time for one turn}}$.',
    video: clip(problemLesson, 'A wind turbine blade that starts pointing down', 1010, 1301),
    book: [q(398, '2', 669), q(399, '6', 669), q(398, '1a to d', 669)], more: [q(406, '5d to g', 670)],
    ask: (n) => {
      const turn = [10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60, 72][n], r = 4 + n % 7, low = 1 + n % 3;
      return {
        prompt: `A Ferris wheel has radius ${r} m, turns once every ${turn} s, and riders get on at the lowest point, ${low} m up. Write their height as ${m`h=a\cos(kt)^\circ+c`}.`,
        parts: [{ label: '$a=$', value: -r }, { label: '$k=$', value: 360 / turn }, { label: '$c=$', value: low + r }],
        solution: lines(`Starts at the bottom, so cosine is flipped: ${m`a=-${r}`}.`, m`k=\frac{360}{${turn}}=${360 / turn}`, `The centre is one radius above the lowest point: ${m`c=${low}+${r}=${low + r}`}.`, m`h=${timed('cos', -r, 360 / turn, low + r)}`),
      };
    },
  },
  {
    id: 'build-times', title: 'Given one high and one low', remember: 'High to low is only half a period, so double that time. For cosine, $d$ is the time of the high point.',
    video: clip(problemLesson, 'A swaying skyscraper', 340, 632),
    book: [q(399, '3', 669), q(400, '8a to c', 669), q(399, '5', 669), q(405, '13a to f', 670)], more: [q(400, '7', 669), q(399, '4', 669)],
    ask: (n) => {
      const t = 1 + n % 5, half = [2, 3, 4, 5, 6, 9][n % 6], a = 3 + n % 6, c = a + 2 + n % 4;
      return {
        prompt: `The water at a dock is deepest, ${c + a} m, at ${t} h and shallowest, ${c - a} m, at ${t + half} h. Write the depth as ${m`d(t)=a\cos\bigl(k(t-d)\bigr)^\circ+c`} with ${m`a>0`}, using the smallest positive ${m`d`}.`,
        parts: [{ label: '$a=$', value: a }, { label: '$k=$', value: 180 / half }, { label: '$d=$', value: t }, { label: '$c=$', value: c }],
        solution: lines(m`a=\frac{${c + a}-${c - a}}{2}=${a},\quad c=\frac{${c + a}+${c - a}}{2}=${c}`, `Deep to shallow is half a period: ${m`2(${half})=${2 * half}`} h for a full one.`, m`k=\frac{360}{${2 * half}}=${180 / half}`, `The high point is at ${m`t=${t}`}, so ${m`d=${t}`}.`),
      };
    },
  },
  {
    id: 'model-data', title: 'Temperatures over a year', remember: 'A year is 12 months, so $k=30$. Month 0 is January. If January is the coldest month, use a flipped cosine with no shift.',
    video: clip(wheelLesson, 'Building a temperature equation', 632, 810, teacher),
    book: [q(392, '8', 668), q(405, '11c to g', 670)], more: [q(393, '10b', 669)],
    ask: (n) => {
      const low = -(4 + n), high = 16 + 2 * (n % 5), a = (high - low) / 2, c = (high + low) / 2;
      return {
        prompt: `In one city the average temperature is lowest in January, ${low} °C, and highest in July, ${high} °C. With January as ${m`t=0`}, write ${m`T=a\cos(kt)^\circ+c`}.`,
        parts: [{ label: '$a=$', value: -a }, { label: '$k=$', value: 30 }, { label: '$c=$', value: c }],
        solution: lines(m`\text{Amplitude}=\frac{${high}-(${low})}{2}=${a}`, `It starts at the lowest value, so ${m`a=-${a}`}.`, m`k=\frac{360}{12}=30,\quad c=\frac{${high}+(${low})}{2}=${c}`),
      };
    },
  },
] };

export const solving: LessonCheck = { ...nelson, skills: [
  {
    id: 'model-value', title: 'Finding the height at a time', remember: `Put the time in for $t$, multiply by $k$ first, then take the cosine or sine. ${degreeNote}`,
    video: clip(wheelLesson, 'What is the height at a given time?', 385, 470, teacher),
    book: [q(400, '8d', 669), q(398, '1f', 669), q(405, '13g', 670)], more: [q(393, '11', 669), q(406, '5h', 670)],
    ask: (n) => {
      const k = [12, 15, 18, 20, 24, 30][n % 6], a = 3 + n % 5, c = a + 1 + n % 3, t = 3 + n, h = -a * cos(k * t) + c;
      return {
        prompt: `${m`h(t)=${timed('cos', -a, k, c)}`} is a rider’s height in metres after ${m`t`} seconds. Find the height at ${m`t=${t}`} to two decimal places.`,
        parts: [{ label: 'Height (m)', value: round2(h) }],
        solution: lines(m`${k}(${t})=${k * t}^\circ`, m`-${a}\cos ${k * t}^\circ+${c}\approx ${round2(h)}\text{ m}`, degreeNote),
      };
    },
  },
  {
    id: 'model-time', title: 'Finding when a height is reached', remember: 'Get the cosine alone, use $\\cos^{-1}$, then divide by $k$. The second time is the same distance before the end of the cycle: period minus the first time.',
    video: clip(wheelLesson, 'When is the rider 40 feet up?', 470, 632, teacher),
    book: [q(363, '3', 664), q(404, '6e', 670), q(404, '5d', 670), q(376, '3d', 666)], more: [q(401, '14', 669)],
    ask: (n) => {
      const period = [20, 24, 30, 36, 40, 60][n % 6], k = 360 / period, a = 5 + n % 4, c = a + 2, up = 1 + n % 4, first = Math.acos(up / a) / rad / k;
      return {
        prompt: `A rider’s height is ${m`h(t)=${timed('cos', a, k, c)}`} metres, with ${m`t`} in seconds. Find the two times in the first turn when the height is ${c + up} m. Use two decimal places.`,
        parts: [{ label: 'First (s)', value: round2(first) }, { label: 'Second (s)', value: round2(period - first) }], anyOrder: true,
        solution: lines(m`${c + up}=${timed('cos', a, k, c)}`, m`\cos(${k}t)^\circ=\frac{${up}}{${a}}`, m`${k}t=\cos^{-1}\left(\tfrac{${up}}{${a}}\right)\approx ${round2(first * k)}`, m`t\approx ${round2(first)}`, m`\text{Second time}=${period}-${round2(first)}\approx ${round2(period - first)}`, 'Don’t round until the end.'),
      };
    },
  },
  {
    id: 'model-limits', title: 'Domain and range in a real situation', remember: 'Domain: from 0 to (number of turns × period). Range: from the lowest height to the highest height.',
    video: clip(problemLesson, 'Highest, lowest and time for one turn', 174, 222),
    book: [q(398, '2d', 669), q(405, '13c and d', 670), q(399, '4b', 669)], more: [q(406, '1d and e', 670), q(400, '8b', 669)],
    ask: (n) => {
      const k = [9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60][n], turns = 3 + n % 5, a = 4 + n % 5, c = a + 1 + n % 3;
      return {
        prompt: `${m`h(t)=${timed('cos', -a, k, c)}`} is the height of a seat in metres after ${m`t`} seconds. The ride lasts ${turns} full turns. When does it end, and what are the lowest and highest heights?`,
        parts: [{ label: 'Ends at (s)', value: turns * 360 / k }, { label: 'Lowest (m)', value: c - a }, { label: 'Highest (m)', value: c + a }],
        solution: lines(m`\text{One turn}=\frac{360}{${k}}=${360 / k}\text{ s}`, m`${turns}\times ${360 / k}=${turns * 360 / k}\implies 0\le t\le ${turns * 360 / k}`, m`${c}-${a}=${c - a},\quad ${c}+${a}=${c + a}\implies ${c - a}\le h\le ${c + a}`),
      };
    },
  },
] };
