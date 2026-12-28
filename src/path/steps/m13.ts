import type { Step } from '../types';

export const m13: Step = {
  id: 'm13', subject: 'math', fills: ['m13'], minutes: 27,
  title: 'Prove that two messy sides are the same thing',
  idea: 'You aren’t solving for anything: take the messier side and rewrite it, one true step at a time, until it is the other side.',
  guess: {
    prompt: 'A friend says that sin θ + cos θ is always 1. They try 0° and get 1. They try 90° and get 1. Is it true for every angle?',
    options: ['Yes, it worked both times', 'No, it fails at 45°', 'Yes, because of Pythagoras'], answer: 'No, it fails at 45°',
    reveal: 'At 45° it gives about 1.41. Angles that work can’t prove anything about the ones you didn’t try. The one that is always true has squares in it.',
  },
  scene: { type: 'twosides', id: 'pythag' },
  touch: {
    ask: 'Move the angle anywhere you like. Try to make the two sides different.',
    saw: 'You can’t. On a circle of radius 1 the height is sin θ and the distance across is cos θ, so Pythagoras says sin²θ + cos²θ = 1 at every angle. That is a proof: it says why, so nobody has to try them all.',
  },
  clip: { id: 'rS1T_b4WZzA', title: 'Where a proof has to start', author: 'Eddie Woo', start: 62, end: 162, look: 'why the first line can’t be the thing you’re proving.' },
  problems: [
    {
      first: {
        id: 'm13-messy', kind: 'Take the messier side',
        prompt: 'Prove that $\\sec\\theta-\\cos\\theta=\\sin\\theta\\tan\\theta$. (Remember: $\\sec\\theta=\\frac{1}{\\cos\\theta}$ and $\\tan\\theta=\\frac{\\sin\\theta}{\\cos\\theta}$.)',
        start: ['Work on the left side only. It has more to tidy up, and the right side shows where you want to end.', 'Write it with sine and cosine: $\\frac{1}{\\cos\\theta}-\\cos\\theta$. Next, give both parts the bottom $\\cos\\theta$.'],
        parts: [
          { label: 'As one fraction over $\\cos\\theta$, the top is', options: ['1 − cos θ', 'cos²θ − 1', '1 − cos²θ'], value: '1 − cos²θ' },
          { label: 'That top is the same as', options: ['sin²θ', '(1 − cos θ)²', 'sin θ'], value: 'sin²θ' },
          { label: 'Check: the left side at 60°', value: 1.5 },
        ],
        slip: 'cos θ over 1 becomes cos²θ over cos θ. Then look for 1 − cos²θ inside sin²θ + cos²θ = 1.',
        solution: '$\\frac{1}{\\cos\\theta}-\\cos\\theta=\\frac{1-\\cos^2\\theta}{\\cos\\theta}$\n$\\sin^2\\theta+\\cos^2\\theta=1$, so $1-\\cos^2\\theta=\\sin^2\\theta$.\n$\\frac{\\sin^2\\theta}{\\cos\\theta}=\\sin\\theta\\times\\frac{\\sin\\theta}{\\cos\\theta}=\\sin\\theta\\tan\\theta$\nThat is the right side, so it is proved.\nCheck at 60°: $2-0.5=1.5$, and $\\sin60^\\circ\\tan60^\\circ=1.5$.',
      },
      again: {
        id: 'm13-messy-b', kind: 'See it on the circle',
        prompt: 'On a circle of radius 1, an arm points up and to the right. Its height is 0.6. How far across is it? Now work out $1-\\sin^2\\theta$. Which of these is it the same as?',
        parts: [{ label: 'How far across, $\\cos\\theta$', value: 0.8 }, { label: '$1-\\sin^2\\theta$', value: 0.64 }, { label: 'That is the same as', options: ['cos θ', '(1 − sin θ)²', 'cos²θ'], value: 'cos²θ' }],
        slip: 'The arm is the long side: 1² = 0.6² + across². And sin²θ is 0.6 × 0.6.',
        solution: '$1-0.36=0.64$, and $\\sqrt{0.64}=0.8$ across.\nSo $1-\\sin^2\\theta=0.64=0.8^2=\\cos^2\\theta$.\n$(1-0.6)^2$ is only 0.16. The square is on the sine, not on the bracket.\nIt works the other way as well: $1-\\cos^2\\theta=\\sin^2\\theta$.',
      },
    },
    {
      first: {
        id: 'm13-join', kind: 'Join, swap, cancel',
        prompt: 'Prove that $\\frac{\\cos\\theta}{1+\\sin\\theta}+\\tan\\theta=\\sec\\theta$ wherever both sides have a value. Start on the left and make it one fraction.',
        parts: [
          { label: 'Shared bottom', options: ['1 + sin θ + cos θ', 'cos θ (1 + sin θ)', 'cos²θ (1 + sin θ)'], value: 'cos θ (1 + sin θ)' },
          { label: 'The top, before you tidy it', options: ['cos²θ + sin θ + sin²θ', 'cos θ + sin θ + sin²θ', 'cos²θ + sin θ + 1'], value: 'cos²θ + sin θ + sin²θ' },
          { label: 'The top, after you tidy it', options: ['2 + sin θ', '1 + sin²θ', '1 + sin θ'], value: '1 + sin θ' },
          { label: 'Check: both sides at 60°', value: 2 },
        ],
        slip: 'Write tan θ as sin θ over cos θ. Then give both fractions the bottom cos θ (1 + sin θ), and look for sin²θ + cos²θ on top.',
        solution: '$\\frac{\\cos\\theta}{1+\\sin\\theta}+\\frac{\\sin\\theta}{\\cos\\theta}=\\frac{\\cos^2\\theta+\\sin\\theta(1+\\sin\\theta)}{\\cos\\theta(1+\\sin\\theta)}$\nThe top is $\\cos^2\\theta+\\sin\\theta+\\sin^2\\theta=1+\\sin\\theta$.\n$1+\\sin\\theta$ is now a factor of the whole top and the whole bottom, so it cancels.\n$\\frac{1}{\\cos\\theta}=\\sec\\theta$, and that is the right side.\nCheck at 60°: $\\sec60^\\circ=2$, and the left side gives $0.27+1.73=2$.',
      },
      again: {
        id: 'm13-join-b', kind: 'Test it before you prove it',
        prompt: 'One angle has $\\sin\\theta=0.6$ and $\\cos\\theta=0.8$. Work out each piece of $\\frac{\\cos\\theta}{1+\\sin\\theta}+\\tan\\theta=\\sec\\theta$ for that angle. Do the two sides match? Is that a proof?',
        parts: [
          { label: '$\\cos\\theta\\div(1+\\sin\\theta)$', value: 0.5 }, { label: '$\\tan\\theta$', value: 0.75 }, { label: '$\\sec\\theta$', value: 1.25 },
          { label: 'A proof?', options: ['yes, the two sides match', 'no, it is only one angle'], value: 'no, it is only one angle' },
        ],
        slip: 'Tangent is sine divided by cosine, and secant is 1 divided by cosine.',
        solution: '$0.8\\div1.6=0.5$ and $0.6\\div0.8=0.75$. Together they make 1.25.\n$1\\div0.8=1.25$, so the two sides match.\nIt is a good test, because one miss would have shown that it’s false. For a proof you do the same steps with $\\sin\\theta$ and $\\cos\\theta$ left as letters.',
      },
    },
    {
      first: {
        id: 'm13-wrong', kind: 'Find where the proof breaks',
        prompt: 'Someone checks whether $(\\sin\\theta+\\cos\\theta)^2-1=2\\sin\\theta\\cos\\theta$ is always true. They work on the left side.\nLine 1: $\\sin^2\\theta+\\cos^2\\theta-1$\nLine 2: $1-1$\nLine 3: $0$\nSo they say it’s false. Which line goes wrong first, and what did it leave out? What is the left side really at 45°?',
        parts: [{ label: 'First wrong line', value: 1 }, { label: 'It left out', options: ['sin θ cos θ', '2 sin θ cos θ', '2 sin θ + 2 cos θ'], value: '2 sin θ cos θ' }, { label: 'Left side at 45°', value: 1 }],
        slip: 'Squaring a bracket means multiplying it by itself: (sin θ + cos θ)(sin θ + cos θ). That gives four pieces, not two.',
        solution: '$(\\sin\\theta+\\cos\\theta)^2=\\sin^2\\theta+2\\sin\\theta\\cos\\theta+\\cos^2\\theta$. Line 1 lost the middle.\n$\\sin^2\\theta+\\cos^2\\theta=1$, so the left side is $1+2\\sin\\theta\\cos\\theta-1=2\\sin\\theta\\cos\\theta$.\nThat is the right side. It is true for every angle.\nCheck at 45°: $(\\sqrt2)^2-1=1$, and $2\\times\\frac{\\sqrt2}{2}\\times\\frac{\\sqrt2}{2}=1$.',
      },
      again: {
        id: 'm13-wrong-b', kind: 'Try it with 3 and 4',
        prompt: 'Work out $(3+4)^2$. Then work out $3^2+4^2$. They aren’t the same. Find the piece that is missing, and use it to fill the box: $(\\sin\\theta+\\cos\\theta)^2=1+\\square\\sin\\theta\\cos\\theta$.',
        parts: [{ label: '$(3+4)^2$', value: 49 }, { label: '$3^2+4^2$', value: 25 }, { label: 'Number in the box', value: 2 }],
        slip: 'The missing 24 is 3 × 4 twice, once from each bracket.',
        solution: '$7^2=49$ and $9+16=25$. The gap is $24=2\\times3\\times4$.\n$(a+b)^2=a^2+2ab+b^2$\nWith sine and cosine, $a^2+b^2$ is 1, so $(\\sin\\theta+\\cos\\theta)^2=1+2\\sin\\theta\\cos\\theta$.',
      },
    },
  ],
  say: {
    prompt: 'A classmate asks: “Why can’t I write both sides equal and then do the same thing to both of them?” Pick the best answer.',
    options: ['You would be starting from the thing you still have to show', 'You are never allowed to multiply both sides of an equation', 'It only works when you know what the angle is'],
    answer: 'You would be starting from the thing you still have to show',
    model: 'Writing them as equal already says that it’s true, and that is what you have to show. So take one side, usually the messier one. Change it with facts you know, such as sin²θ + cos²θ = 1. When it has turned into the other side, the proof is done.',
  },
  done: 'You can show that two sides match at every angle, not only at the ones you try.',
  next: 'Next in Math: a two-hour practice paper, as long as the real exam.',
  later: [
    {
      id: 'm13-later-1', kind: 'What is your first line?',
      prompt: 'Prove that $\\tan\\theta\\csc\\theta=\\sec\\theta$ wherever both sides have a value. ($\\csc\\theta$ is $1\\div\\sin\\theta$.) Pick your first line for the left side. Then say what cancels, and check both sides at 60°.',
      parts: [
        { label: 'First line', options: ['(sin θ ÷ cos θ) × (1 ÷ sin θ)', '(cos θ ÷ sin θ) × (1 ÷ sin θ)', 'tan θ csc θ ÷ sec θ = 1'], value: '(sin θ ÷ cos θ) × (1 ÷ sin θ)' },
        { label: 'What cancels', options: ['cos θ', 'tan θ', 'sin θ'], value: 'sin θ' }, { label: 'Both sides at 60°', value: 2 },
      ],
      slip: 'Stay on the left side and write everything with sine and cosine. Dividing by sec θ would already use the right side.',
      solution: '$\\frac{\\sin\\theta}{\\cos\\theta}\\times\\frac{1}{\\sin\\theta}$\n$\\sin\\theta$ cancels and leaves $\\frac{1}{\\cos\\theta}=\\sec\\theta$.\nWhere $\\sin\\theta=0$, $\\csc\\theta$ has no value, so those angles are left out.\nCheck at 60°: $1\\div0.5=2$',
    },
    {
      id: 'm13-later-2', kind: 'One angle can sink it',
      prompt: 'A friend says that $\\tan\\theta+1=\\sec\\theta$ for every angle, because both sides are 1 at 0°. Try 45°. What do you get on each side?',
      parts: [{ label: 'Left side at 45°', value: 2 }, { label: 'Right side at 45° (2 decimals)', value: 1.41 }, { label: 'So it is', options: ['true for every angle', 'true for some angles only'], value: 'true for some angles only' }],
      slip: 'tan 45° is 1. sec 45° is 1 divided by cos 45°.',
      solution: 'Left: $1+1=2$\nRight: $1\\div\\cos45^\\circ=\\sqrt2\\approx1.41$\nOne angle that fails is enough to show that it isn’t always true.\nThe true one has squares: $\\tan^2\\theta+1=\\sec^2\\theta$. At 45° that is $1+1=2$ on both sides.',
    },
    {
      id: 'm13-later-3', kind: 'It factors',
      prompt: 'Simplify $\\frac{\\cos^2\\theta}{1+\\sin\\theta}$ until there is no fraction left. (Leave out the angles where the bottom is 0.) Then find its value at 30° without a calculator.',
      parts: [{ label: 'What is left', options: ['1 + sin θ', '1 − sin θ', 'cos θ − sin θ'], value: '1 − sin θ' }, { label: 'Value at 30°', value: 0.5 }],
      slip: 'Swap cos²θ for 1 − sin²θ. That is a difference of squares, so it splits into two brackets.',
      solution: '$\\cos^2\\theta=1-\\sin^2\\theta=(1-\\sin\\theta)(1+\\sin\\theta)$\n$1+\\sin\\theta$ cancels and leaves $1-\\sin\\theta$.\nAt 30°: $1-\\frac12=\\frac12$\nCheck: $\\frac{0.75}{1.5}=0.5$',
    },
  ],
  from: ['mcr-16-review-u5a'],
};
