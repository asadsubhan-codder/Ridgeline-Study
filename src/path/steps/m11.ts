import type { Step } from '../types';

export const m11: Step = {
  id: 'm11', subject: 'math', fills: ['m11'], minutes: 29,
  title: 'Find sine and cosine past 90 degrees',
  idea: 'On a circle of radius 1, sine is how high you are and cosine is how far across, so past 90° only the signs are new.',
  guess: {
    prompt: 'A big wheel turns. Angles are measured from its right-hand side. One seat is at 30° and another is at 150°. Which seat is higher?',
    options: ['The one at 150°, it has turned further', 'The one at 30°', 'They are equally high'], answer: 'They are equally high',
    reveal: '150° is 30° short of the far side, so the two seats are mirror images. Same height means same sine. The only thing that changed is left and right.',
  },
  scene: { type: 'circle', start: 30, show: ['sin'] },
  touch: {
    ask: 'Drag the point around the circle. Watch its height: past 90°, then past 180°.',
    saw: 'The height grows to 1 at 90°, comes back down, and goes below zero after 180°. At 30° and 150° it is ½. At 210° and 330° it is −½. It is the same triangle four times, with new signs. A minus angle turns the other way, clockwise.',
  },
  clip: { id: 'L23-3LuV8yw', title: 'Sine past 90 degrees', author: 'C-Infinity', start: 95, end: 296, look: 'the moment the triangle turns into a point on a circle, and which way is negative.' },
  problems: [
    {
      first: {
        id: 'm11-exact', kind: 'One triangle, new signs',
        prompt: 'No calculator. Sketch the arm at 210°, then find $\\cos210^\\circ$ and $\\sin210^\\circ$ exactly.',
        start: ['210° is 30° past 180°, so the triangle against the flat line has a 30° angle. That is the related angle.', 'Cut a triangle with sides 2, 2, 2 in half and you get sides 1, $\\sqrt3$ and 2. So $\\cos30^\\circ=\\frac{\\sqrt3}{2}$ and $\\sin30^\\circ=\\frac12$.'],
        parts: [{ label: 'At 210° you are', options: ['left and above', 'left and below', 'right and below'], value: 'left and below' }, { label: '$\\cos210^\\circ$', options: ['√3/2', '−1/2', '−√3/2'], value: '−√3/2' }, { label: '$\\sin210^\\circ$', value: -0.5 }],
        slip: 'Cosine is how far across, and left is negative. Sine is how high, and below the centre is negative.',
        solution: '210° is past 180° and before 270°, so the arm points left and down.\nAcross is negative: $\\cos210^\\circ=-\\frac{\\sqrt3}{2}$\nThe height is negative: $\\sin210^\\circ=-\\frac12$',
      },
      again: {
        id: 'm11-exact-b', kind: 'Mirror a point',
        prompt: 'At 60° the point on the circle is $\\left(\\frac12,\\frac{\\sqrt3}{2}\\right)$. Flip it to the left side at the same height. What angle is it at now? What are its cosine and sine?',
        parts: [{ label: 'New angle (degrees)', value: 120 }, { label: 'Cosine', value: -0.5 }, { label: 'Sine', options: ['√3/2', '−√3/2', '1/2'], value: '√3/2' }],
        slip: 'It is 60° short of the far side, and the far side is 180°.',
        solution: '$180^\\circ-60^\\circ=120^\\circ$\nAcross changes sign: $\\cos120^\\circ=-\\frac12$\nThe height stays: $\\sin120^\\circ=\\frac{\\sqrt3}{2}$',
      },
    },
    {
      first: {
        id: 'm11-clue', kind: 'From one ratio to the rest',
        prompt: 'You know that $\\sin\\theta=-\\frac{7}{25}$ and that $\\cos\\theta$ is positive. Draw the triangle in the right place. Then find the rest.',
        start: ['The arm can have any length $r$. Sine is height ÷ $r$, cosine is across ÷ $r$, and tangent is height ÷ across.', 'Three more names: $\\sec\\theta$ is 1 ÷ cosine, $\\csc\\theta$ is 1 ÷ sine and $\\cot\\theta$ is 1 ÷ tangent.'],
        parts: [
          { label: 'Quadrant (1 to 4)', value: 4 }, { label: '$\\cos\\theta$', value: 0.96 },
          { label: '$\\tan\\theta$', options: ['−24/7', '−7/24', '7/24'], value: '−7/24' }, { label: '$\\sec\\theta$', value: 25 / 24 },
        ],
        slip: 'Down 7, 25 along the arm, and to the right. Pythagoras gives the third side. Secant is the cosine upside down.',
        solution: 'Height negative, across positive: below and to the right, quadrant 4.\n$25^2-7^2=576$, so across is 24.\n$\\cos\\theta=\\frac{24}{25}=0.96$ and $\\tan\\theta=\\frac{-7}{24}$\n$\\sec\\theta=1\\div\\frac{24}{25}=\\frac{25}{24}$',
      },
      again: {
        id: 'm11-clue-b', kind: 'From a point',
        prompt: 'The arm of an angle goes through $(-6,8)$. Find $r$, the length of the arm. Then find $\\sin\\theta$, $\\cos\\theta$ and $\\theta$.',
        parts: [{ label: '$r$', value: 10 }, { label: '$\\sin\\theta$', value: 0.8 }, { label: '$\\cos\\theta$', value: -0.6 }, { label: '$\\theta$ (nearest degree)', value: 127 }],
        slip: 'Shrink it to a circle of radius 1 by dividing by r. Height over r is the sine. The point is up and to the left, so the angle is between 90° and 180°.',
        solution: '$r=\\sqrt{(-6)^2+8^2}=\\sqrt{100}=10$\n$\\sin\\theta=\\frac{8}{10}=0.8$ and $\\cos\\theta=\\frac{-6}{10}=-0.6$\nRelated angle: $\\sin^{-1}0.8\\approx53^\\circ$\nUp and to the left: $180^\\circ-53^\\circ=127^\\circ$',
      },
    },
    {
      first: {
        id: 'm11-mix', kind: 'A test-sized one',
        prompt: 'No calculator. Find the exact value of $2\\sin^2225^\\circ+\\tan(-60^\\circ)\\cos330^\\circ$. Draw a small triangle for each angle.',
        parts: [{ label: '$\\sin^2225^\\circ$', value: 0.5 }, { label: '$\\tan(-60^\\circ)\\times\\cos330^\\circ$', value: -1.5 }, { label: 'Total', value: -0.5 }],
        slip: 'A negative angle turns clockwise, so −60° points down and to the right. And squaring a negative height makes it positive.',
        solution: '225° is 45° past 180°: $\\sin225^\\circ=-\\frac{\\sqrt2}{2}$, and its square is $\\frac24=\\frac12$.\n$-60^\\circ$ is down and to the right: $\\tan(-60^\\circ)=-\\sqrt3$\n330° is 30° short of a full turn, on the right: $\\cos330^\\circ=\\frac{\\sqrt3}{2}$\n$-\\sqrt3\\times\\frac{\\sqrt3}{2}=-\\frac32$\n$2\\times\\frac12-\\frac32=-\\frac12$',
      },
      again: {
        id: 'm11-mix-b', kind: 'No values needed',
        prompt: 'No calculator, and you don’t need any values. Which other angle under 360° has the same sine as 50°? Which other one has the same cosine as 50°? What is $\\cos130^\\circ+\\cos50^\\circ$?',
        parts: [{ label: 'Same sine as 50°', value: 130 }, { label: 'Same cosine as 50°', value: 310 }, { label: '$\\cos130^\\circ+\\cos50^\\circ$', value: 0 }],
        slip: 'Same sine means same height, so flip left to right. Same cosine means same distance across, so flip up to down.',
        solution: 'Same height, other side: $180^\\circ-50^\\circ=130^\\circ$\nSame distance across, below the line: $360^\\circ-50^\\circ=310^\\circ$\n130° and 50° are equally far across, one to the left and one to the right. They cancel to 0.',
      },
    },
  ],
  say: {
    prompt: 'A classmate asks: “How can sin 150° be positive when cos 150° is negative?” Pick the best answer.',
    options: ['At 150° you are above the centre, but to the left of it', 'Cosine is negative for every angle past 90 degrees', 'Sine is always positive, and cosine can be either one'],
    answer: 'At 150° you are above the centre, but to the left of it',
    model: 'On the circle, sine is the height and cosine is the distance across. At 150° you are above the centre, so sine is positive. You are to the left, so cosine is negative. Past 270° you are back on the right, and cosine is positive again.',
  },
  done: 'You can find exact values all the way around the circle, without a calculator.',
  next: 'Next in Math: go the other way, from a height back to both of its angles.',
  later: [
    {
      id: 'm11-later-1', kind: 'What is your first line?',
      prompt: 'A test asks for the exact value of $\\cos315^\\circ$. (Cut a square corner to corner and you get sides 1, 1 and $\\sqrt2$.) Pick your first line, then finish it.',
      parts: [{ label: 'First line', options: ['cos 315° = −cos 45°', 'cos 315° = cos 45°', 'cos 315° = cos 135°'], value: 'cos 315° = cos 45°' }, { label: 'Exact value', options: ['√3/2', '−√2/2', '√2/2'], value: '√2/2' }],
      slip: '315° is 45° short of a full turn. Is that to the left or to the right of the centre?',
      solution: '315° is below the line and to the right, so cosine is positive.\nThe related angle is $360^\\circ-315^\\circ=45^\\circ$.\n$\\cos315^\\circ=\\cos45^\\circ=\\frac{\\sqrt2}{2}$',
    },
    {
      id: 'm11-later-2', kind: 'One over',
      prompt: 'No calculator. $\\sec$ is 1 over cosine, $\\csc$ is 1 over sine and $\\cot$ is 1 over tangent. Find $\\sec120^\\circ$, $\\csc150^\\circ$ and $\\cot135^\\circ$.',
      parts: [{ label: '$\\sec120^\\circ$', value: -2 }, { label: '$\\csc150^\\circ$', value: 2 }, { label: '$\\cot135^\\circ$', value: -1 }],
      slip: 'Find the cosine, sine and tangent first, with their signs. Then turn each one upside down.',
      solution: '$\\cos120^\\circ=-\\frac12$, so $\\sec120^\\circ=-2$.\n$\\sin150^\\circ=\\frac12$, so $\\csc150^\\circ=2$.\n$\\tan135^\\circ=-1$, so $\\cot135^\\circ=-1$.',
    },
    {
      id: 'm11-later-3', kind: 'How high is the seat?',
      prompt: 'A wheel has a radius of 10 m and its centre is 12 m above the ground. A seat starts at the right-hand side and turns through 210°. How high above the ground is it? At which other angle is a seat at that height?',
      parts: [{ label: 'Height (m)', value: 7 }, { label: 'Other angle (degrees)', value: 330 }],
      slip: 'Sine times the radius is the height above or below the centre. Then add the 12.',
      solution: '$\\sin210^\\circ=-\\frac12$, so the seat is $10\\times\\frac12=5$ m below the centre.\n$12-5=7$ m above the ground.\nThe mirror image at the same height is $360^\\circ-30^\\circ=330^\\circ$.',
    },
  ],
  from: ['mcr-16-review-u5a'],
};
