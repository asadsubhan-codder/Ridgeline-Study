import type { LessonRef, Mistake, PersonalLesson, Round } from '../domain/study';
import mathLibrary from './math-library.json';
import engineeringLibrary from './engineering-library.json';
import { engineeringExercises, mixedCircuit } from './engineering-practice';
import { mathExercises } from './math-practice';

export interface Problem { prompt: string; solution: string }
interface Video { id: string; title: string; author: string; start?: number; end?: number }
export interface LessonContent extends LessonRef {
  title: string;
  description: string;
  unit?: string;
  worksheet?: string;
  olderWorksheet?: string;
  solutions?: string;
  videos: readonly Video[];
  ideas?: readonly string[];
  first: Problem;
  practice: Problem;
  fresh: (round: Round, attempt: number, mistake: Mistake | null) => Problem;
}

const signed = (value: number) => value < 0 ? `(${value})` : `${value}`;

function periodic(period: number, low: number, high: number, first = 2): Problem {
  return {
    prompt: `A repeating graph has consecutive peaks at $x=${first}$ and $x=${first + period}$. Its maximum is $${high}$ and its minimum is $${low}$. Find its period, axis, amplitude and range.`,
    solution: [
      `Period: $${first + period}-${first}=${period}$.`,
      `Axis: $y=\\frac{${high}+${signed(low)}}{2}=${(high + low) / 2}$.`,
      `Amplitude: $\\frac{${high}-${signed(low)}}{2}=${(high - low) / 2}$.`,
      `Range: $${low}\\le y\\le ${high}$.`,
    ].join('\n'),
  };
}

const roundOffset = { fresh: 0, return2: 3, return7: 6 } satisfies Record<Round, number>;
const exerciseIndex = (round: Round, attempt: number) => 2 + (round === 'fresh' ? 0 : round === 'return2' ? 1 : 2) + 10 * attempt;

export const builtIn: readonly LessonContent[] = [
  {
    id: 'periodic-functions', subject: 'math', essential: true, order: 1,
    title: 'Periodic functions', unit: 'Unit 6: Sinusoidal functions', description: 'Read the period, amplitude, axis and range of a repeating graph.',
    videos: [{ id: 'oWuEVzdAF3k', title: 'Periodic functions', author: 'JensenMath' }],
    first: periodic(8, 2, 10), practice: periodic(6, -3, 5, 1),
    fresh: (round, attempt, mistake) => {
      const n = roundOffset[round] + attempt * 10;
      if (round === 'return2' || (round === 'fresh' && mistake === 'reading')) {
        const first = 5 + n;
        const period = 8 + n;
        return {
          prompt: `A tide gauge reaches consecutive low points at ${first} and ${first + period} hours. During each cycle the water is as low as 1 m and as high as ${9 + n} m. Find the next low point, the period and the range.`,
          solution: `Period: $${first + period}-${first}=${period}$ hours.\nNext low point: $${first + period}+${period}=${first + 2 * period}$ hours.\nRange: $1\\le h\\le${9 + n}$ metres.`,
        };
      }
      return periodic(7 + n, -4 + (n % 3), 8 + n, 3 + n);
    },
  },
  {
    id: 'series-parallel', subject: 'engineering', essential: true, order: 2,
    title: 'Series, parallel and mixed circuits', unit: 'Electronics', description: 'Trace the paths and find where current splits and voltage changes.',
    videos: [
      { id: '8Z0jhQeYDUE', title: 'Series and parallel: the idea', author: 'FuseSchool' },
      { id: '-PiB2Xd3P94', title: 'Solving a whole circuit', author: 'Jesse Mason' },
    ],
    first: {
      prompt: 'Two identical lamps are wired in series. What happens to the other lamp if one is removed? Draw how you could wire the lamps so the other stays on.',
      solution: 'Removing either lamp opens the only path.\nIn parallel, give each lamp a separate path between the same two junctions.\nRemoving one lamp leaves the other path intact.',
    },
    practice: mixedCircuit(1).problem,
    fresh: (round, attempt) => mixedCircuit(exerciseIndex(round, attempt)).problem,
  },
];

export function lessonCatalog(personal: readonly PersonalLesson[]): LessonContent[] {
  return [...curriculum, ...personal.map((lesson, index): LessonContent => ({
    ...lesson, essential: true, order: index + 1, description: lesson.prompt, videos: [],
    first: { prompt: lesson.prompt, solution: 'Compare your work with your own class notes or marking guide.' },
    practice: { prompt: 'Choose a similar question from your class materials and try it on paper.', solution: 'Check your answer against your class materials. Find the first step you would change.' },
    fresh: (round) => ({ prompt: round === 'fresh' ? 'Pick a new problem from your class materials and solve it without notes.' : round === 'return2' ? 'Choose an unused problem on this topic and explain each step from memory.' : 'Find an unused problem that mixes this topic with an earlier one. Decide which method to use and complete it without notes.', solution: 'Use the key for the specific problem you chose. Mark it as solved only if you could do it from memory.' }),
  }))];
}

const importedMath = mathLibrary.filter((lesson) => lesson.id !== 'mcr-01-periodic').map((lesson): LessonContent => {
  const exercise = mathExercises[lesson.id];
  return {
    ...lesson, subject: 'math', description: lesson.unit,
    first: exercise(0), practice: exercise(1),
    fresh: (round, attempt) => exercise(exerciseIndex(round, attempt)),
  };
});

const importedEngineering = engineeringLibrary.map((lesson): LessonContent => {
  const exercise = engineeringExercises[lesson.id];
  return {
    ...lesson, subject: 'engineering', essential: true, description: lesson.unit,
    first: exercise(0), practice: exercise(1), fresh: (round, attempt) => exercise(exerciseIndex(round, attempt) + attempt),
  };
});

const curriculum = [...builtIn, ...importedMath, ...importedEngineering]
  .sort((a, b) => a.subject.localeCompare(b.subject) || a.order - b.order);

export const mistakeLabels: Record<Mistake, string> = { method: 'Didn’t know how', algebra: 'Algebra slip', reading: 'Misread the question', unsure: 'Not sure' };
export const mistakePrompts: Record<Mistake, string> = {
  method: 'Write the rule you need, and why it applies. Cover the example before you redo the problem.',
  algebra: 'Redo the first calculation that went wrong. Keep units on each line and check the result.',
  reading: 'Underline the given values and circle what the question asks. Then solve it again.',
  unsure: 'Compare one line at a time with the worked answer. Redo from the first line you would change.',
};

export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;
