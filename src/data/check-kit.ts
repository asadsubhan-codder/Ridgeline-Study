import type { PuzzleSet } from './puzzles-sensors';

// Test-first lessons: a typed check finds the weak skills, then each one gets a short video, textbook problems and a proof.
export type Part = { label: string; value: number } | { label: string; options: readonly string[]; value: string }
  /** Letters, such as hex digits or a coded word. Capitals and spaces don't matter. */
  | { label: string; text: true; value: string };
export interface CheckQuestion { prompt: string; parts: readonly Part[]; anyOrder?: boolean; solution: string }
/** Textbook questions are named by page and number only. Pictures of them come from the learner's own copy. */
export interface BookQuestion { id: string; page: number; number: string; answers: number }
export interface Skill {
  id: string; title: string; remember: string; note?: string;
  video: { id: string; title: string; author: string; seconds: number; start?: number; end?: number; /** What to get out of it, shown above the video. */ look?: string };
  /** A second video, for a topic that one video doesn't cover. */
  also?: Skill['video'];
  book: readonly BookQuestion[]; more: readonly BookQuestion[];
  ask: (n: number) => CheckQuestion;
  puzzles?: PuzzleSet;
}
/** Without a textbook, `book` is left out and every topic uses questions the app writes and marks. */
export interface LessonCheck { book?: string; pageOffset?: number; skills: readonly Skill[] }
export const skillVideos = (skill: Skill) => skill.also ? [skill.video, skill.also] : [skill.video];
export const watchSeconds = (skill: Skill) => skillVideos(skill).reduce((sum, { seconds }) => sum + seconds, 0);
export const nelson = { book: 'Nelson Functions 11', pageOffset: 10 } as const;
/** Right answers needed on a topic that has no textbook questions. */
export const drillGoal = 6;

export const q = (page: number, number: string, answers: number): BookQuestion => ({ id: `p${page}-${number.replace(/[^a-z0-9]/g, '')}`, page, number, answers });
export const m = (parts: TemplateStringsArray, ...values: unknown[]) => `$${String.raw(parts, ...values)}$`;
export const lines = (...items: string[]) => items.join('\n');
export const plus = (value: number) => value < 0 ? `-${-value}` : `+${value}`;
/** '13a to c' becomes 'Question 13, parts a to c'. */
export const questionName = (number: string) => {
  const [, whole, parts] = /^(\d+)(.*)$/.exec(number)!;
  return `Question ${whole}${parts ? `, part${parts.length > 1 ? 's' : ''} ${parts}` : ''}`;
};

/** Places where the book's printed answer is wrong or hard to read. */
export const answerNotes: Record<string, string> = {
  'p35-2': 'The book has a small mistake in part f. The dot at $(4,4)$ is filled in, so the range ends with $y\\ge 4$, not $y>4$.',
  'p48-10': 'Part f is $\\frac13$.',
  'p71-16': 'The book’s root sign is too long. The $-2$ belongs outside it: $y=3\\sqrt{-(x-5)}-2$.',
  'p77-19atoc': 'The question says $x\\ge -4$, so the domains should include the end value: a) $x\\ge -4$, b) $x\\le 4$, c) $x\\ge -5$.',
  'p353-4aandf': 'Only check parts a and f. The book’s answers to b and e don’t match its graphs.',
  'p353-5': 'There is no part f in this question. The answer is a and b.',
  'p363-3': 'The shape and times in the book’s graph are right, but it should go between 1 and -1, not 2.5 and -2.5.',
  'p363-8': 'Skip the window settings and the increasing and decreasing parts. Read the amplitude, period and axis straight from each equation.',
  'p391-1': 'The book is wrong for graph b. Its period is 180°, so it is $y=\\cos\\bigl(2(x-90^\\circ)\\bigr)+2$, or $y=-\\cos(2x)+2$. A sine answer can also be right.',
  'p392-5': 'The book is wrong for part b. The highest value is at 360°, so it is $y=4\\cos\\bigl(\\tfrac12(x-360^\\circ)\\bigr)+17$, or $y=-4\\cos\\bigl(\\tfrac12x\\bigr)+17$.',
  'p398-1atod': 'The book is wrong for part d. The graph starts on the axis going up, so it is $d=0.5\\sin(180t)^\\circ+1.5$. The range is right.',
  'p399-5': 'The book is wrong here. The lowest point is at 2 s and one period is 20 s, so a) $d=-30\\cos\\bigl(18(t-2)\\bigr)^\\circ$ and b) $d=-9\\cos\\bigl(18(t-2)\\bigr)^\\circ$.',
  'p113-5': 'Two answers are printed badly. Part a is $\\frac{1}{a-1}$ and part b is $\\frac{-(x+3)}{5}$.',
  'p202-9c': 'The book is wrong here. $4\\sqrt{12}-3\\sqrt{48}=8\\sqrt3-12\\sqrt3=-4\\sqrt3$.',
  'p269-14': 'The label on the book’s graph should say 69, not 90. The temperatures are right.',
  'p281-5': 'The book has two angles swapped in part b. Triangle ii is 45° and triangle iii is 56°.',
  'p310-8': 'In part b, the only rule is $\\cos\\alpha\\ne0$. The book’s $\\tan\\alpha\\ne-1$ is a mistake.',
  'p318-2': 'The second length in part c is 5.5 m, not 5.6 m.',
  'p318-3': 'Part c has a second triangle the book leaves out: $C=92^\\circ$, $B=52^\\circ$, $b=6.7$ cm.',
  'p318-4': 'Part b is 68°. The 23° in the book is a mistake.',
  'p339-8': 'In part b, the short side of the second triangle is 5.6 cm, not 5.5 cm.',
  'p339-9': 'There are two answers: 30.5 km or 5.7 km. The book only gives the first.',
};
