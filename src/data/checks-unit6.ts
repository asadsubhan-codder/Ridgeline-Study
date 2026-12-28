import { lines, m, q, type LessonCheck, type Skill } from './check-kit';

// One JensenMath lesson follows this textbook section, so its chapters serve as short clips.
const clip = (title: string, start: number, end: number): Skill['video'] => ({ id: 'oWuEVzdAF3k', title, author: 'JensenMath', start, end, seconds: end - start });
const wrap = (value: number) => value < 0 ? `(${value})` : `${value}`;

export const periodic: LessonCheck = {
  book: 'Nelson Functions 11', pageOffset: 10,
  skills: [
    {
      id: 'period', title: 'Finding the period', remember: 'The period is one full cycle: peak to next peak, or low point to next low point. Peak to low point is only half.',
      video: clip('Is it periodic? What is the period?', 35, 200),
      book: [q(352, '1', 663), q(353, '4a and f', 663), q(353, '5', 663), q(354, '6', 663)], more: [q(352, '3a', 663), q(356, '13a to c', 663)],
      ask: (n) => {
        const first = 1 + n, half = 3 + n % 4;
        if (n % 2 === 0) return {
          prompt: `A wave has a peak at ${m`x=${first}`}. The very next low point is at ${m`x=${first + half}`}. Find its period and the ${m`x`}-value of the next peak.`,
          parts: [{ label: 'Period', value: 2 * half }, { label: 'Next peak $x=$', value: first + 2 * half }],
          solution: lines(`Peak to low point is half a cycle: ${m`${first + half}-${first}=${half}`}.`, m`\text{Period}=2(${half})=${2 * half}`, m`\text{Next peak}=${first}+${2 * half}=${first + 2 * half}`),
        };
        const period = 4 + n % 5, last = first + 3 * period;
        return {
          prompt: `The first low point of a wave is at ${m`x=${first}`} and the fourth low point is at ${m`x=${last}`}. Find its period and the ${m`x`}-value of the fifth low point.`,
          parts: [{ label: 'Period', value: period }, { label: 'Fifth low point $x=$', value: last + period }],
          solution: lines('From the first low point to the fourth is 3 cycles, not 4.', m`\text{Period}=\frac{${last}-${first}}{3}=${period}`, m`${last}+${period}=${last + period}`),
        };
      },
    },
    {
      id: 'axis', title: 'Equation of the axis', remember: 'The axis is halfway between the highest and lowest values. Add them and divide by 2, and write it as $y=$ a number.',
      video: { id: 's4cLM0l1gd4', title: 'Axis (midline), amplitude and period', author: 'Khan Academy', seconds: 298 }, note: 'This video says “midline”. Your class says “equation of the axis”.',
      book: [q(352, '2', 663), q(355, '8b', 663), q(376, '2a to d', 666)], more: [q(404, '1a to d', 669), q(406, '1b', 670)],
      ask: (n) => {
        const high = 7 + n, low = -(3 + 2 * (n % 4));
        return {
          prompt: `A periodic graph goes as high as ${m`y=${high}`} and as low as ${m`y=${low}`}. What is the equation of its axis?`,
          parts: [{ label: '$y=$', value: (high + low) / 2 }],
          solution: lines(m`y=\frac{${high}+(${low})}{2}=\frac{${high + low}}{2}=${(high + low) / 2}`, 'Keep the minus sign when you add the lowest value.'),
        };
      },
    },
    {
      id: 'amplitude', title: 'Amplitude', remember: 'Amplitude is the distance from the axis up to the top. It is half the total height, and never negative.',
      video: clip('What is the amplitude?', 200, 373),
      book: [q(355, '9', 663), q(355, '8c', 663), q(404, '1d to f', 669)], more: [q(376, '2e', 666), q(376, '5c', 666), q(352, '3f', 663)],
      ask: (n) => {
        const a = 3 + n, c = 1 + n % 3;
        if (n % 2 === 0) return {
          prompt: `The lowest value of a periodic function is ${m`${c - a}`} and its highest value is ${m`${c + a}`}. Find its amplitude.`,
          parts: [{ label: 'Amplitude', value: a }],
          solution: lines(m`\text{Total height}=${c + a}-(${c - a})=${2 * a}`, m`\text{Amplitude}=\frac{${2 * a}}{2}=${a}`),
        };
        return {
          prompt: `The axis of a periodic function is ${m`y=${c}`} and its lowest value is ${m`${c - a}`}. Find its amplitude and its highest value.`,
          parts: [{ label: 'Amplitude', value: a }, { label: 'Highest value', value: c + a }],
          solution: lines(`The amplitude is the distance from the axis to the lowest value: ${m`${c}-(${c - a})=${a}`}.`, `The highest value is the same distance above the axis: ${m`${c}+${a}=${c + a}`}.`),
        };
      },
    },
    {
      id: 'range', title: 'Range from the axis and amplitude', remember: 'Go down one amplitude from the axis for the lowest value, and up one for the highest. Range is about $y$, so the period doesn’t matter.',
      video: { id: 'E2DVAj5XqeE', title: 'Domain and range from a graph', author: 'Khan Academy India', seconds: 243 },
      book: [q(355, '10', 663), q(376, '1', 666), q(404, '2', 669), q(355, '8d', 663)], more: [q(352, '3c', 663), q(406, '1d', 670)],
      ask: (n) => {
        const c = n % 2 ? 2 + n : -(2 + n), a = 5 + n % 4, period = 6 + n;
        return {
          prompt: `A periodic function has period ${period}, amplitude ${a} and axis ${m`y=${c}`}. State its range.`,
          parts: [{ label: 'From $y=$', value: c - a }, { label: 'to $y=$', value: c + a }],
          solution: lines(m`\text{Lowest}=${c}-${a}=${c - a}`, m`\text{Highest}=${c}+${a}=${c + a}`, m`${c - a}\le y\le ${c + a}`, `The period ${period} isn’t needed.`),
        };
      },
    },
    {
      id: 'predict', title: 'Predicting values far away', remember: 'Adding or subtracting whole periods never changes the output. Take away periods until you reach an $x$-value you know.',
      video: clip('Predicting values', 495, 777),
      book: [q(354, '7f to h', 663), q(355, '8e to g', 663), q(355, '12c to f', 663)], more: [q(406, '1e and f', 670), q(356, '13a to c', 663)],
      ask: (n) => {
        const period = 7 + n % 5, known = 2 + n % 3, value = 4 + n, other = known + 2, otherValue = -(1 + n), k = 3 + n % 4;
        const far = known + k * period, before = other - 2 * period;
        return {
          prompt: `${m`f`} has period ${period}, ${m`f(${known})=${value}`} and ${m`f(${other})=${otherValue}`}. Find ${m`f(${far})`} and ${m`f(${before})`}.`,
          parts: [{ label: `$f(${far})=$`, value }, { label: `$f(${before})=$`, value: otherValue }],
          solution: lines(m`${far}-${k}(${period})=${known}\implies f(${far})=f(${known})=${value}`, m`${before}+2(${period})=${other}\implies f(${before})=f(${other})=${otherValue}`),
        };
      },
    },
    {
      id: 'context', title: 'Periodic functions in real life', remember: 'Say what each number means: the period is the time for one full turn, the axis is the middle height and the amplitude is the radius of the wheel.',
      video: clip('A word problem', 777, 947),
      book: [q(354, '7a to e', 663), q(355, '8a to d', 663), q(356, '15', 663)], more: [q(376, '5a to d', 666), q(404, '4', 670)],
      ask: (n) => {
        const start = 4 + n, half = 15 + 5 * (n % 4), low = 1 + n % 3, radius = 6 + n;
        const top = start + half;
        return {
          prompt: `On a Ferris wheel, a rider is first at the lowest point, ${low} m up, at ${start} s. They first reach the top, ${low + 2 * radius} m up, at ${top} s. Find the time for one full turn, the radius of the wheel and the next time they reach the top.`,
          parts: [{ label: 'One turn (s)', value: 2 * half }, { label: 'Radius (m)', value: radius }, { label: 'Next at the top (s)', value: top + 2 * half }],
          solution: lines(`Bottom to top is half a turn: ${m`${top}-${start}=${half}`} s, so a full turn takes ${m`2(${half})=${2 * half}`} s.`, m`\text{Radius}=\frac{${low + 2 * radius}-${wrap(low)}}{2}=${radius}\text{ m}`, m`\text{Next top}=${top}+${2 * half}=${top + 2 * half}\text{ s}`),
        };
      },
    },
  ],
};
