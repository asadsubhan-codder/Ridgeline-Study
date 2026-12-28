import type { Step } from '../types';

export const m14: Step = {
  id: 'm14', subject: 'math', fills: ['m14'], minutes: 29,
  title: 'Measure what you can’t walk to',
  idea: 'A side and the angle it faces are a pair: with one full pair use the sine law, and with none start with the cosine law.',
  guess: {
    prompt: 'Two straight roads leave the same corner with 60° between them. You walk 5 km along one, and a friend walks 12 km along the other. How far apart are you?',
    options: ['Less than 13 km', 'Exactly 13 km', 'More than 13 km'], answer: 'Less than 13 km',
    reveal: '13 comes from Pythagoras, and that needs a right angle. At 60° the roads stay closer together, so it is less. The cosine law is Pythagoras with a fix for the angle: a² = b² + c² − 2bc cos A.',
  },
  scene: { type: 'triangle', known: 'SAS' },
  touch: {
    ask: 'The filled circles are what you know about this triangle. Tap to add or take away. Try to make a pair: an angle and the side straight across from it.',
    saw: 'One full pair is enough for the sine law. Two sides and the angle between them have no pair, and three sides have no pair, so those start with the cosine law. Two angles always give you the third.',
  },
  clip: { id: 'j3VLbjsWdHo', title: 'Which law?', author: 'FuseSchool', start: 52, end: 150, look: 'the complete pair, a side and the angle across from it.' },
  problems: [
    {
      first: {
        id: 'm14-river', kind: 'A tree across the river',
        prompt: 'You and a friend stand 18 m apart on a straight river bank. You both look at one tree on the other side. Between the bank and the tree you measure 64°, and your friend measures 51°. How far is the tree from you?',
        start: ['Draw it. The 18 m side faces the angle at the tree, and the two angles you know give you that one.', 'A side divided by the sine of the angle it faces is the same for all three sides: $\\frac{a}{\\sin A}=\\frac{b}{\\sin B}=\\frac{c}{\\sin C}$.'],
        parts: [{ label: 'Angle at the tree', value: 65 }, { label: 'The side you want faces', options: ['your 64°', 'your friend’s 51°', 'the angle at the tree'], value: 'your friend’s 51°' }, { label: 'Distance (m, 1 decimal)', value: 15.4 }],
        slip: 'The line from you to the tree starts at your 64°, so it can’t face it. It faces the corner it doesn’t touch.',
        solution: '$180^\\circ-64^\\circ-51^\\circ=65^\\circ$\nThe 18 m and the 65° face each other. That is a full pair.\nYour line to the tree faces your friend’s 51°: $\\frac{d}{\\sin51^\\circ}=\\frac{18}{\\sin65^\\circ}$\n$d=\\frac{18\\sin51^\\circ}{\\sin65^\\circ}\\approx15.4$ m\nA smaller angle faces a shorter side, and 15.4 is less than 18.',
      },
      again: {
        id: 'm14-river-b', kind: 'Two right triangles',
        prompt: 'In triangle $ABC$, the side $AC$ is 10 m. The angle at $A$ is 30° and the angle at $B$ is 45°. Drop a straight line from $C$ down to $AB$. How high is it? Then use the right triangle on the other side to find $BC$.',
        parts: [{ label: 'Height (m)', value: 5 }, { label: '$BC$ (m, 1 decimal)', value: 7.1 }],
        slip: 'Both right triangles share that height. In one it is 10 × sin 30°. In the other it is BC × sin 45°.',
        solution: 'On the left: $h=10\\sin30^\\circ=5$\nOn the right: $h=BC\\times\\sin45^\\circ$, so $BC=\\frac{5}{\\sin45^\\circ}\\approx7.1$\nBoth sides give the same height, so $10\\sin30^\\circ=BC\\sin45^\\circ$. That is the sine law: two right triangles standing back to back.',
      },
    },
    {
      first: {
        id: 'm14-largest', kind: 'Three sides, no angles',
        prompt: 'A triangular frame has sides of 7 m, 9 m and 12 m. How big is its largest angle?\nThe two laws: $\\frac{a}{\\sin A}=\\frac{b}{\\sin B}$ and $a^2=b^2+c^2-2bc\\cos A$.',
        parts: [{ label: 'The largest angle faces the side of', value: 12 }, { label: 'Its cosine (2 decimals)', value: -0.11 }, { label: 'The angle (nearest degree)', value: 96 }],
        slip: 'The 126 is stuck to the cosine. In 144 = 130 − 126 cos A, move the 130 first. Then divide by −126.',
        solution: 'The largest angle faces the longest side, 12.\nThere is no angle, so there is no pair: cosine law.\n$12^2=7^2+9^2-2(7)(9)\\cos A$\n$144=130-126\\cos A$, so $\\cos A=\\frac{14}{-126}\\approx-0.11$\n$A\\approx96^\\circ$\nThe cosine is negative, so the angle is past 90°.',
      },
      again: {
        id: 'm14-largest-b', kind: 'Compare with Pythagoras',
        prompt: 'A triangle has sides 5, 7 and 8. With a right angle across from the 8, $5^2+7^2$ would equal $8^2$. Work out both and compare. What does that say about the angle? Then use $8^2=5^2+7^2-2(5)(7)\\cos A$ to find it.',
        parts: [{ label: '$5^2+7^2$', value: 74 }, { label: 'The angle is', options: ['less than 90°', 'exactly 90°', 'more than 90°'], value: 'less than 90°' }, { label: 'The angle (nearest degree)', value: 82 }],
        slip: '8² is only 64. The side is shorter than a right angle would make it, so the angle has closed a little.',
        solution: '$5^2+7^2=74$ and $8^2=64$. The 8 is shorter than a right angle would give, so the angle is less than 90°.\n$64=74-70\\cos A$, so $\\cos A=\\frac{10}{70}$\n$A\\approx82^\\circ$\nThe part with $\\cos A$ is the fix. At 90° it is 0, and Pythagoras is left.',
      },
    },
    {
      first: {
        id: 'm14-bearing', kind: 'Two walks from one camp',
        prompt: 'A bearing is an angle measured clockwise from north, all the way around to 360°. From a camp, hiker A walks 20 km on a bearing of 040°. Hiker B walks 28 km on a bearing of 155°. Draw north first. How far apart are they? Then find the angle at hiker A in the triangle.',
        parts: [
          { label: 'Angle between the two walks', value: 115 }, { label: 'Law to start with', options: ['sine law', 'cosine law'], value: 'cosine law' },
          { label: 'Distance apart (km, 1 decimal)', value: 40.7 }, { label: 'Angle at hiker A (nearest degree)', value: 39 },
        ],
        slip: 'Work out 2 × 20 × 28 × cos 115° as one piece. It is negative, so taking it away makes the distance longer. After that you have a full pair.',
        solution: '$155^\\circ-40^\\circ=115^\\circ$ at the camp, between the two sides you know. No pair: cosine law.\n$d^2=20^2+28^2-2(20)(28)\\cos115^\\circ\\approx1184+473.3$\n$d\\approx40.7$ km\nNow $d$ and 115° are a pair: $\\frac{\\sin A}{28}=\\frac{\\sin115^\\circ}{40.7}$\n$\\sin A\\approx0.623$, so $A\\approx39^\\circ$',
      },
      again: {
        id: 'm14-bearing-b', kind: 'One on each side of north',
        prompt: 'Bearings go clockwise from north, all the way around to 360°. Two planes leave one airport. One flies 50 km on a bearing of 350°, and the other flies 50 km on 030°. What is the angle between them? How far apart are they?',
        parts: [{ label: 'Angle between them', value: 40 }, { label: 'Distance apart (km, 1 decimal)', value: 34.2 }],
        slip: '350° is 10° short of north, and 030° is 30° past it.',
        solution: '$10^\\circ+30^\\circ=40^\\circ$\nTwo sides and the angle between them: no pair, so cosine law.\n$d^2=50^2+50^2-2(50)(50)\\cos40^\\circ\\approx1169.8$\n$d\\approx34.2$ km',
      },
    },
  ],
  say: {
    prompt: 'A classmate asks: “I know two sides and one angle. Why can’t I always use the sine law?” Pick the best answer.',
    options: ['The sine law only works if there is a right angle', 'It needs the angle that faces one of those two sides', 'With two sides you always have to use Pythagoras'],
    answer: 'It needs the angle that faces one of those two sides',
    model: 'The sine law compares each side with the angle it faces, so you need one full pair. If the angle is between your two sides, it faces the side you don’t know, and there is no pair. Find that side with the cosine law. Then you have a pair and can go on with the sine law.',
  },
  done: 'You can look at any triangle and know which law to start with.',
  next: 'Next in Math: the one case where two different triangles fit the same facts.',
  later: [
    {
      id: 'm14-later-1', kind: 'What is your first line?',
      prompt: 'Triangle $ABC$ has $a=11$, $c=7$ and an angle of 35° at $B$. Find side $b$ to 1 decimal. Pick your first line, then finish it.',
      parts: [{ label: 'First line', options: ['b ÷ sin 35° = 11 ÷ sin A', 'b² = 11² + 7² − 2(11)(7) cos 35°', 'b² = 11² + 7² + 2(11)(7) cos 35°'], value: 'b² = 11² + 7² − 2(11)(7) cos 35°' }, { label: '$b$', value: 6.6 }],
      slip: 'The 35° is between the two sides you know, so it faces b. You don’t have a full pair yet.',
      solution: '$b^2=121+49-154\\cos35^\\circ\\approx170-126.1=43.9$\n$b\\approx6.6$\nAt a right angle $b^2$ would be 170. With 35° the side has to be much shorter, and it is.',
    },
    {
      id: 'm14-later-2', kind: 'Sort them first',
      prompt: 'Triangle 1: $A=40^\\circ$, $a=8$, $b=10$.\nTriangle 2: sides 5, 6 and 7.\nTriangle 3: $A=70^\\circ$, $B=50^\\circ$, $c=9$.\nTriangle 4: $a=6$, $b=9$, $C=100^\\circ$.\nHow many of them can you start with the sine law? Then find side $c$ in triangle 4, to 1 decimal.',
      parts: [{ label: 'Can start with the sine law', value: 2 }, { label: '$c$ in triangle 4', value: 11.7 }],
      slip: 'Look for a letter that comes as a capital and a small one. In triangle 3, find the third angle first.',
      solution: 'Triangle 1 has $A$ and $a$. Triangle 3 gives $C=60^\\circ$, and that pairs with $c$. That is 2.\nTriangles 2 and 4 have no pair.\n$c^2=6^2+9^2-2(6)(9)\\cos100^\\circ\\approx117+18.8$\n$c\\approx11.7$',
    },
    {
      id: 'm14-later-3', kind: 'Fence for a garden',
      prompt: 'A garden is a triangle. Two of its sides are 8 m and 15 m, with 60° between them. No calculator. How long is the third side? How much fence goes all the way around?',
      parts: [{ label: 'Third side (m)', value: 13 }, { label: 'Fence (m)', value: 36 }],
      slip: 'cos 60° is ½, so 2 × 8 × 15 × cos 60° is only 8 × 15.',
      solution: '$8^2+15^2-2(8)(15)\\times\\frac12=64+225-120=169$\n$\\sqrt{169}=13$ m\n$8+15+13=36$ m\nPythagoras would have said 17, but this isn’t a right angle.',
    },
  ],
  from: ['mcr-17-review-u5b'],
};
