import type { Step } from '../types';

export const m12: Step = {
  id: 'm12', subject: 'math', fills: ['m12'], minutes: 28,
  title: 'Find every angle that fits',
  idea: 'A circle passes every height twice, so one sine gives two angles, and your calculator only tells you one.',
  guess: {
    prompt: 'You need the angles where sin θ = −0.5. Your calculator says −30°. The question wants every angle from 0° to 360°. What do you write down?',
    options: ['30° and 150°', '330°', '210° and 330°'], answer: '210° and 330°',
    reveal: '−30° is the same place as 330°. The circle passes that height once more, on the left, at 210°. The calculator never mentions that one.',
  },
  scene: { type: 'circle', start: 90, show: ['sin', 'pair'] },
  touch: {
    ask: 'Both dots start at the top. Drag one to the left and watch the other. They stay at the same height. Stop where the height says −1/2.',
    saw: 'The height is −½ at 210° and at 330°. Both are 30° from the flat line. One is 30° past 180°, and the other is 30° short of 360°. Only the very top and the very bottom have one angle.',
  },
  clip: { id: 'pIC1P7WbNUA', title: 'One value, two angles', author: 'MrCOMeara', start: 49, end: 170, look: 'the minus sign being left out at first, then used to pick the quadrants.' },
  problems: [
    {
      first: {
        id: 'm12-place', kind: 'Pick the sides last',
        prompt: 'No calculator. Solve $\\sqrt2\\,\\sin\\theta+1=0$ for every angle from 0° to 360°.',
        start: ['Get $\\sin\\theta$ alone, the way you would with $x$: $\\sin\\theta=-\\frac{1}{\\sqrt2}$.', 'Leave the minus out for now. $\\frac{1}{\\sqrt2}=\\frac{\\sqrt2}{2}=\\sin45^\\circ$, so the related angle is 45°.'],
        parts: [{ label: 'Both arms point', options: ['above the centre', 'left of the centre', 'below the centre'], value: 'below the centre' }, { label: 'Smaller angle', value: 225 }, { label: 'Larger angle', value: 315 }],
        slip: 'Now use the minus: the height is below the centre. Go 45° past 180°, then stop 45° before 360°.',
        solution: 'The sine is negative, so both arms point below the centre.\n$180^\\circ+45^\\circ=225^\\circ$\n$360^\\circ-45^\\circ=315^\\circ$\nCheck: $\\sqrt2\\times\\left(-\\frac{1}{\\sqrt2}\\right)+1=0$',
      },
      again: {
        id: 'm12-place-b', kind: 'One triangle, four angles',
        prompt: 'A calculator says $\\cos^{-1}(0.4)\\approx66.4^\\circ$. Put it away now. Sketch that arm and flip it. Which other angle has the cosine 0.4? Which two have the cosine $-0.4$?',
        parts: [{ label: 'Other angle for 0.4', value: 293.6 }, { label: 'Smaller angle for −0.4', value: 113.6 }, { label: 'Larger angle for −0.4', value: 246.4 }],
        slip: 'Cosine is how far across. The same distance to the right means flip up to down. A minus means go to the left.',
        solution: 'Same distance to the right, below the line: $360^\\circ-66.4^\\circ=293.6^\\circ$\nTo the left, 66.4° short of 180°: $180^\\circ-66.4^\\circ=113.6^\\circ$\nTo the left, 66.4° past 180°: $180^\\circ+66.4^\\circ=246.4^\\circ$\nOne related angle gives all four. The sign tells you which two you want.',
      },
    },
    {
      first: {
        id: 'm12-factor', kind: 'It’s a quadratic underneath',
        prompt: 'Solve $2\\sin^2x-\\sin x-1=0$ for every angle from 0° to 360°. ($\\sin^2x$ means $\\sin x$ times itself.) Write $s$ for $\\sin x$ first, and solve for $s$.',
        parts: [
          { label: 'Smaller $s$', value: -0.5 }, { label: 'Larger $s$', value: 1 },
          { label: 'Smallest angle', value: 90 }, { label: 'Middle angle', value: 210 }, { label: 'Largest angle', value: 330 },
        ],
        slip: '2s² − s − 1 factors into (2s + 1)(s − 1). Each answer for s is a height, so ask where the circle has that height. One of them is at the very top.',
        solution: '$2s^2-s-1=(2s+1)(s-1)=0$, so $s=-\\frac12$ or $s=1$.\n$\\sin x=1$ happens once, at the very top: 90°.\n$\\sin x=-\\frac12$ has the related angle 30° and is below the centre: 210° and 330°.\nCheck at 90°: $2(1)^2-1-1=0$',
      },
      again: {
        id: 'm12-factor-b', kind: 'Find what got lost',
        prompt: 'A friend solves $\\sin^2x=\\sin x$ by dividing both sides by $\\sin x$. That leaves $\\sin x=1$, so they write 90° and stop. Some angles are missing. What is the sine of the missing ones? How many are there from 0° to 360°, counting both ends?',
        parts: [{ label: 'Their sine', value: 0 }, { label: 'How many are missing', value: 3 }, { label: 'The middle one', value: 180 }],
        slip: 'You can’t divide by something that might be 0. Bring everything to one side and take out sin x instead.',
        solution: '$\\sin^2x-\\sin x=0$\n$\\sin x(\\sin x-1)=0$, so $\\sin x=0$ or $\\sin x=1$.\nThe height is 0 on the flat line: 0°, 180° and 360°. Those are the three that got lost.\nDividing by $\\sin x$ threw them away.',
      },
    },
    {
      first: {
        id: 'm12-flip', kind: 'The calculator says error',
        prompt: 'Solve $4\\sec\\theta+5=0$ for every angle from 0° to 360°. ($\\sec\\theta$ means $1\\div\\cos\\theta$.) A friend gets $\\sec\\theta=-1.25$, types $\\cos^{-1}(-1.25)$ and sees an error. Why? Then find both angles, to the nearest degree.',
        parts: [
          { label: 'It is an error because', options: ['cosine can’t be negative', 'no cosine goes below −1', 'the calculator is in the wrong mode'], value: 'no cosine goes below −1' },
          { label: '$\\cos\\theta$', value: -0.8 }, { label: 'Smaller angle', value: 143 }, { label: 'Larger angle', value: 217 },
        ],
        slip: '−1.25 is the secant. Turn it upside down to get the cosine. Then find the related angle without the minus.',
        solution: 'On a circle of radius 1 you can’t be further across than 1, so $-1.25$ is not a cosine.\n$\\cos\\theta=1\\div(-1.25)=-0.8$\nRelated angle: $\\cos^{-1}(0.8)\\approx37^\\circ$\nNegative cosine is to the left: $180^\\circ-37^\\circ=143^\\circ$ and $180^\\circ+37^\\circ=217^\\circ$\nCheck: $4\\div(-0.8)+5=0$',
      },
      again: {
        id: 'm12-flip-b', kind: 'From a picture',
        prompt: 'An arm 8 cm long turns around a centre. Its tip is 5 cm to the left of the centre. The cosine is how far across, divided by the arm. The secant is that fraction upside down. Find both. Then find the two angles the arm could be at, to the nearest degree.',
        parts: [{ label: '$\\cos\\theta$', value: -0.625 }, { label: '$\\sec\\theta$', value: -1.6 }, { label: 'Smaller angle', value: 129 }, { label: 'Larger angle', value: 231 }],
        slip: 'Left is negative. The tip can be above the centre or below it, and both fit.',
        solution: '$\\cos\\theta=\\frac{-5}{8}=-0.625$ and $\\sec\\theta=\\frac{8}{-5}=-1.6$\nRelated angle: $\\cos^{-1}(0.625)\\approx51^\\circ$\nAbove the line: $180^\\circ-51^\\circ=129^\\circ$\nBelow the line: $180^\\circ+51^\\circ=231^\\circ$',
      },
    },
  ],
  say: {
    prompt: 'A classmate asks: “My calculator gave me one angle. How do I know there’s another one?” Pick the best answer.',
    options: ['The circle passes the same height again on the other side', 'You add 180° to whatever the calculator says', 'There is a second angle only when the answer is negative'],
    answer: 'The circle passes the same height again on the other side',
    model: 'The calculator gives one angle, but the circle reaches every height twice, once on the right and once on the left. Find the related angle, use the sign to pick the two quadrants, and measure both arms from 0°. For a cosine, the second arm is flipped up to down.',
  },
  done: 'You can find every angle that fits, even the one your calculator leaves out.',
  next: 'Next in Math: exponents that are zero, negative or a fraction.',
  later: [
    {
      id: 'm12-later-1', kind: 'What is your first line?',
      prompt: 'Solve $4\\cos^2x=3$ for every angle from 0° to 360°. Pick your first line, then finish it.',
      parts: [{ label: 'First line', options: ['cos x = 3/4', 'cos x = ±√3/2', '2 cos x = 3'], value: 'cos x = ±√3/2' }, { label: 'How many angles fit', value: 4 }, { label: 'Largest angle', value: 330 }],
      slip: 'Divide by 4, then take the square root of both sides. A square root brings a plus and a minus.',
      solution: '$\\cos^2x=\\frac34$, so $\\cos x=\\pm\\frac{\\sqrt3}{2}$.\nThe related angle is 30°, and both signs count, so all four quadrants fit.\n30°, 150°, 210° and 330°. That is 4 angles.',
    },
    {
      id: 'm12-later-2', kind: 'Where tangent breaks',
      prompt: '$\\tan\\theta$ is the height divided by how far across. From 0° to 360°, at which two angles does it have no value? At which two is it $-1$?',
      parts: [{ label: 'No value, smaller', value: 90 }, { label: 'No value, larger', value: 270 }, { label: 'Tangent −1, smaller', value: 135 }, { label: 'Tangent −1, larger', value: 315 }],
      slip: 'You can’t divide by 0, so find where the distance across is 0. For −1, the two sizes match and the signs don’t.',
      solution: 'The distance across is 0 at the top and the bottom: 90° and 270°.\nFor $-1$ the height and the distance across are the same size, so the related angle is 45°.\nThe signs are different above to the left and below to the right: 135° and 315°.',
    },
    {
      id: 'm12-later-3', kind: 'On the way down',
      prompt: 'A wheel has a radius of 20 m, and its centre is 22 m above the ground. A seat starts at the right-hand side, level with the centre, and goes up. One full turn takes 12 minutes. At what angle is it 32 m above the ground on the way down? How many minutes after the start is that?',
      parts: [{ label: 'Angle (degrees)', value: 150 }, { label: 'Minutes', value: 5 }],
      slip: '32 m is 10 m above the centre. That gives the sine. The first angle that fits is on the way up.',
      solution: '$32-22=10$ m above the centre, so $\\sin\\theta=\\frac{10}{20}=\\frac12$.\nGoing up: 30°. Coming down: $180^\\circ-30^\\circ=150^\\circ$.\n$\\frac{150}{360}\\times12=5$ minutes',
    },
  ],
  from: ['mcr-16-review-u5a'],
};
