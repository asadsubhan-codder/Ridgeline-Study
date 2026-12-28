import type { Step } from '../types';

export const m15: Step = {
  id: 'm15', subject: 'math', fills: ['m15'], minutes: 28,
  title: 'Find the second triangle that also fits',
  idea: 'A loose side that is long enough to reach the ground, but shorter than the side it hangs from, can land in two places.',
  guess: {
    prompt: 'Two students solve the same triangle. The angle A is 30°, side b is 10 and side a is 6. One of them finds B = 56°. The other one finds B = 124°. Who is right?',
    options: ['Both of them', 'The one with 56°', 'The one with 124°'], answer: 'Both of them',
    reveal: 'sin 56° and sin 124° are the same number, so the sine law can’t tell them apart. Both triangles are real: the same 30°, the same two sides, and a different shape.',
  },
  scene: { type: 'swing', angle: 30, side: 10, start: 4 },
  touch: {
    ask: 'One side is fixed at 10, with 30° at its foot. The other side hangs from the top and can swing. Make it longer and count the triangles. Stop at 5, at 6 and at 11.',
    saw: 'Shorter than 5, it never reaches. At exactly 5 it touches once, with a right angle. Between 5 and 10 it lands in two places. Longer than 10, one of those landings falls behind the corner, so only one is left. The 5 is the height: 10 × sin 30°.',
  },
  clip: { id: 'Io3xZMOrbkQ', title: 'The side that swings', author: 'MrsCantey', start: 2, end: 64, look: 'when the swinging side reaches the bottom once, twice, or not at all.' },
  problems: [
    {
      first: {
        id: 'm15-count', kind: 'Count, then solve both',
        prompt: 'In triangle $ABC$, $A=40^\\circ$, $b=15$ cm and $a=11$ cm. (Side $a$ is across from $A$, and $b$ is across from $B$.) How many triangles fit? Find the angles to the nearest degree.',
        start: ['Draw the 40° at $A$, with the 15 cm side going up from it. The 11 cm side swings from the top.', 'The shortest way down is straight down: $15\\sin40^\\circ\\approx9.6$ cm. That is the height.'],
        parts: [{ label: 'How many triangles', value: 2 }, { label: 'Smaller $B$', value: 61 }, { label: 'Larger $B$', value: 119 }, { label: '$C$ that goes with the larger $B$', value: 21 }],
        slip: 'Compare 11 with the height and with 15. The calculator gives one B. The other one has the same sine: 180° minus the first.',
        solution: '$9.6<11<15$. It is long enough to reach and shorter than the 15, so it lands twice: two triangles.\n$\\frac{\\sin B}{15}=\\frac{\\sin40^\\circ}{11}$, so $\\sin B\\approx0.877$ and $B\\approx61^\\circ$.\nThe other angle with that sine: $180^\\circ-61^\\circ=119^\\circ$\nThen $C=180^\\circ-40^\\circ-119^\\circ=21^\\circ$.',
      },
      again: {
        id: 'm15-count-b', kind: 'Which lengths work?',
        prompt: 'No calculator. A side of 24 cm goes up from the ground at 30°. A loose side hangs from its top. Which lengths of the loose side give exactly two triangles? What happens at the shortest length that still reaches?',
        parts: [{ label: 'It has to be longer than (cm)', value: 12 }, { label: 'and shorter than (cm)', value: 24 }, { label: 'Triangles when it only just reaches', value: 1 }],
        slip: 'The shortest way to the ground is the height, 24 × sin 30°. As long as the 24, it lands right on the corner.',
        solution: 'Height: $24\\sin30^\\circ=12$ cm\nBelow 12 it never reaches. At 12 it hangs straight down and touches once.\nFrom 24 on, one landing is on the corner or behind it, so only one triangle is left.\nTwo triangles need a length between 12 and 24.',
      },
    },
    {
      first: {
        id: 'm15-space', kind: 'Two triangles stand, one lies flat',
        prompt: 'A pole stands straight up from flat ground at $D$. From $B$, 40 m from its foot, the top is at an angle of 35°. From $C$, also on the ground, the top is at 50°. On the ground, angle $BDC$ is 120°. How far apart are $B$ and $C$? Round to 1 decimal, but keep more digits until the end.',
        start: ['Draw three triangles: two standing up that share the pole, and one lying flat on the ground.', 'In a standing triangle, $\\tan$ of the angle is the height of the pole ÷ the distance along the ground.'],
        parts: [{ label: 'Height of the pole (m)', value: 28 }, { label: '$DC$ (m)', value: 23.5 }, { label: '$BC$ (m)', value: 55.6 }],
        slip: 'The pole is the side both standing triangles share, so find it first. The flat triangle then has two sides and the 120° between them.',
        solution: 'Standing on $B$: height $=40\\tan35^\\circ\\approx28.0$ m.\nStanding on $C$: $DC=\\frac{28.0}{\\tan50^\\circ}\\approx23.5$ m.\nFlat on the ground: two sides and the angle between them, so cosine law.\n$BC^2=40^2+23.5^2-2(40)(23.5)\\cos120^\\circ\\approx3092$\n$BC\\approx55.6$ m',
      },
      again: {
        id: 'm15-space-b', kind: 'Through the middle of a box',
        prompt: 'A box is 3 cm by 4 cm on the bottom and 12 cm high. A straw goes from one bottom corner to the opposite top corner. First find the line across the bottom, from corner to corner. Then find the straw, and the angle it makes with the bottom.',
        parts: [{ label: 'Across the bottom (cm)', value: 5 }, { label: 'Straw (cm)', value: 13 }, { label: 'Angle with the bottom (nearest degree)', value: 67 }],
        slip: 'Two right triangles. The first lies on the bottom. The second stands on the line you just found, with the 12 going up.',
        solution: 'On the bottom: $\\sqrt{3^2+4^2}=5$\nStanding up: $\\sqrt{5^2+12^2}=13$\nThe angle is at the bottom corner: $\\tan\\theta=\\frac{12}{5}$, so $\\theta\\approx67^\\circ$.',
      },
    },
    {
      first: {
        id: 'm15-room', kind: 'Is there room for it?',
        prompt: 'Someone solves a triangle with $A=50^\\circ$, $b=9$ cm and $a=12$ cm. They write: “$B=35^\\circ$ or $B=145^\\circ$, so there are two triangles.” Test both angles. How many triangles are there really? What is $C$, to the nearest degree?',
        parts: [{ label: '$A+B$ with the larger $B$', value: 195 }, { label: 'How many triangles', value: 1 }, { label: '$C$', value: 95 }],
        slip: 'All three angles have to add up to 180°. Does 145° leave any room for a third one?',
        solution: '$50^\\circ+145^\\circ=195^\\circ$. That is already more than 180°, so this triangle can’t exist.\nOnly $B=35^\\circ$ is left: one triangle.\n$C=180^\\circ-50^\\circ-35^\\circ=95^\\circ$\nThe sides said so too. The loose side, 12, is longer than 9, so it can land only once.',
      },
      again: {
        id: 'm15-room-b', kind: 'One big angle already',
        prompt: 'No calculator. One angle of a triangle is 110°. For another one, the sine law gives $\\sin B=\\frac12$. Which two angles have that sine? Only one of them fits. Then what is the third angle of the triangle?',
        parts: [{ label: 'Smaller angle with that sine', value: 30 }, { label: 'Larger angle with that sine', value: 150 }, { label: 'Third angle of the triangle', value: 40 }],
        slip: 'Add each one to the 110°. A triangle can’t have two angles past 90°.',
        solution: '$\\sin30^\\circ=\\frac12$, and $180^\\circ-30^\\circ=150^\\circ$ has the same sine.\n$110^\\circ+150^\\circ$ is more than 180°, so $B=30^\\circ$.\n$180^\\circ-110^\\circ-30^\\circ=40^\\circ$',
      },
    },
    {
      first: {
        id: 'm15-tower', kind: 'A tower you can’t reach',
        prompt: 'A tower stands behind a fence, so you can’t get to its base. From one spot you look up at its top at an angle of 32°. You walk 50 m straight toward it, and now the angle is 48°. How tall is the tower? Draw both spots first. Round lengths to the nearest metre.',
        parts: [{ label: 'Angle at the top, between your two lines of sight', value: 16 }, { label: 'From the near spot to the top (m)', value: 96 }, { label: 'Height of the tower (m)', value: 71 }],
        slip: 'Start with the thin triangle: your two spots and the top. Its angles are 32°, 180° − 48°, and whatever is left.',
        solution: 'Thin triangle: 32° at the far spot, $180^\\circ-48^\\circ=132^\\circ$ at the near spot, so 16° at the top.\nThe 50 m faces the 16°: $\\frac{s}{\\sin32^\\circ}=\\frac{50}{\\sin16^\\circ}$, so $s\\approx96$ m.\nNow the right triangle under it: height $=96\\sin48^\\circ\\approx71$ m.\nThe first triangle only gives you a side. The second one gives you the height.',
      },
      again: {
        id: 'm15-tower-b', kind: 'Two right triangles, one height',
        prompt: 'You look up at the top of a pole at 45°. From 20 m farther back you look up at 30°. Call the height $h$. How far is the near spot from the pole? Use $\\tan30^\\circ=\\frac{h}{\\text{far distance}}$ to find $h$, to the nearest metre.',
        parts: [{ label: 'Near spot to the pole', options: ['20', 'h + 20', 'h'], value: 'h' }, { label: 'Height (m)', value: 27 }],
        slip: 'At 45° the two short sides of a right triangle are equal. So the far spot is h + 20 away.',
        solution: 'At 45° the height and the distance are the same, so the near spot is $h$ away and the far spot is $h+20$.\n$h=(h+20)\\tan30^\\circ\\approx0.577h+11.55$\n$0.423h\\approx11.55$, so $h\\approx27$ m',
      },
    },
  ],
  say: {
    prompt: 'A classmate asks: “When do I have to look for a second triangle?” Pick the best answer.',
    options: ['When one of the angles comes out past 90°', 'When all three sides are given and no angle', 'When the angle isn’t between the two sides you know'],
    answer: 'When the angle isn’t between the two sides you know',
    model: 'If the angle isn’t between your two sides, the side across from it can swing. Find the height and compare. Shorter than the height gives no triangle. Between the height and the other side gives two. The sine law shows only one angle, so also try 180° minus it and check that all three angles fit into 180°.',
  },
  done: 'You can tell how many triangles fit before you solve any of them.',
  next: 'Next in Math: a one-hour practice paper. It only asks for things you have already done.',
  later: [
    {
      id: 'm15-later-1', kind: 'What is your first line?',
      prompt: 'In triangle $ABC$, $A=36^\\circ$, $b=20$ cm and $a=9$ cm. Find $B$. Your first line is the height. Pick it, then say how many triangles there are.',
      parts: [{ label: 'First line', options: ['h = 9 sin 36°', 'h = 20 sin 36°', 'h = 20 cos 36°'], value: 'h = 20 sin 36°' }, { label: 'How many triangles', value: 0 }],
      slip: 'The height comes down from the top of the side that starts at A. That is the 20.',
      solution: '$h=20\\sin36^\\circ\\approx11.8$ cm\nThe loose side is only 9 cm, so it never reaches. There is no triangle, and no $B$.\nThe sine law would give $\\sin B\\approx1.31$, and the calculator would say error.',
    },
    {
      id: 'm15-later-2', kind: 'The angle nobody asks about first',
      prompt: 'In triangle $ABC$, $A=30^\\circ$, $b=8$ cm and $a=5$ cm. Two triangles fit. How big can $C$ be? Give both, to the nearest degree.',
      parts: [{ label: 'Larger $C$', value: 97 }, { label: 'Smaller $C$', value: 23 }],
      slip: 'Find both angles B first. Each one leaves a different C.',
      solution: '$\\sin B=\\frac{8\\sin30^\\circ}{5}=0.8$, so $B\\approx53^\\circ$ or $B\\approx127^\\circ$.\n$C=180^\\circ-30^\\circ-53^\\circ=97^\\circ$\n$C=180^\\circ-30^\\circ-127^\\circ=23^\\circ$',
    },
    {
      id: 'm15-later-3', kind: 'Tie down the crane',
      prompt: 'The arm of a crane is 20 m long and leans at 50° to flat ground. A cable from its tip gets tied to the ground, somewhere along the line that runs under the arm. What is the shortest cable that reaches, to 1 decimal? In how many places can a 17 m cable be tied?',
      parts: [{ label: 'Shortest cable (m)', value: 15.3 }, { label: 'Places for a 17 m cable', value: 2 }],
      slip: 'The shortest way to the ground is straight down. Anything longer can swing to either side of that.',
      solution: 'Straight down: $20\\sin50^\\circ\\approx15.3$ m\n17 m is longer than that and shorter than 20, so it lands on both sides of the lowest point.\nThat makes 2 places, and 2 different triangles.',
    },
  ],
  from: ['mcr-17-review-u5b'],
};
