import type { Step } from '../types';

export const m1: Step = {
  id: 'm1', subject: 'math', fills: ['m1'], minutes: 28,
  title: 'Find exactly how high a throw goes',
  idea: 'x² + 6x is a square with one corner missing, so fill in the corner and you can read the lowest point straight off.',
  guess: {
    prompt: 'You throw a ball. After t seconds it is 21 − 5(t − 2)² metres high. You have no graph and no calculator. What is the highest it ever gets?',
    options: ['16 metres', '21 metres', '1 metre'], answer: '21 metres',
    reveal: 'A square is never below zero, so 5(t − 2)² can only take height away. At t = 2 it takes nothing away, and the ball is at 21 metres.',
  },
  scene: { type: 'square', b: 6, c: 5 },
  touch: {
    ask: 'This is x² + 6x + 5. The 6x is two strips, each 3 wide. Slide and turn them until they hug two sides of the square.',
    saw: 'They nearly make a bigger square, x + 3 on each side. The missing corner is 3 by 3, which is 9. You only had 5, so you are 4 short: (x + 3)² − 4. The square can’t go below 0, so the lowest value is −4, when x is −3.',
  },
  problems: [
    {
      first: {
        id: 'm1-corner', kind: 'Fill the corner',
        prompt: 'Find the lowest value of $x^2-8x+21$, and the $x$ where it happens.',
        start: ['Half of 8 is 4, so the square is $(x-4)^2$.', '$(x-4)^2=x^2-8x+16$. The corner uses up 16 of the 21.'],
        parts: [{ label: 'Lowest value', value: 5 }, { label: '$x$ at the lowest point', value: 4 }, { label: 'Can it ever equal 0?', options: ['Yes', 'No'], value: 'No' }],
        slip: 'The square already holds 16 of the 21. What is left over sits outside it, and the square is 0 when x − 4 is 0.',
        solution: '$x^2-8x+21=(x^2-8x+16)+5$\n$=(x-4)^2+5$\nThe square is 0 when $x=4$, and it is never below 0.\nSo the lowest value is 5, at $x=4$. It can’t get down to 0.\nFilling the corner like this is called completing the square.',
      },
      again: {
        id: 'm1-corner-b', kind: 'Find the corner first',
        prompt: 'Which number turns $x^2+10x+\\square$ into a perfect square? Use it to find the lowest value of $x^2+10x+28$.',
        parts: [{ label: 'Number in the box', value: 25 }, { label: 'Lowest value', value: 3 }, { label: '$x$ at the lowest point', value: -5 }],
        slip: 'Halve the 10, then square it. The square is x plus something, so it reaches 0 at a negative x.',
        solution: 'Half of 10 is 5, and $5^2=25$.\n$x^2+10x+25=(x+5)^2$\n$28=25+3$, so the rule is $(x+5)^2+3$.\nThe square is 0 at $x=-5$. The lowest value is 3.',
      },
    },
    {
      first: {
        id: 'm1-wrong', kind: 'Find the first wrong line',
        prompt: 'A friend looks for the highest value of $-2x^2+12x-7$.\nLine 1: $-2(x^2-6x)-7$\nLine 2: $-2(x^2-6x+9)-7-9$\nLine 3: $-2(x-3)^2-16$\nWhich line goes wrong first? Then find the real highest value.',
        parts: [{ label: 'First wrong line', value: 2 }, { label: 'Real highest value', value: 11 }, { label: '$x$ at the highest point', value: 3 }],
        slip: 'Put x = 0 into each line. The first one that stops giving −7 is the wrong one.',
        solution: 'The 9 went inside a bracket that is multiplied by $-2$.\nSo line 2 really put in $-2\\times9=-18$, not 9.\nTo keep the rule the same, add 18 back: $-2(x^2-6x+9)+18-7$\n$=-2(x-3)^2+11$\nThe square takes nothing away at $x=3$, so the highest value is 11.',
      },
      again: {
        id: 'm1-wrong-b', kind: 'Multiply it back out',
        prompt: 'Multiply out $5(x+2)^2$. Then use it to fill the box: $5x^2+20x+3=5(x+2)^2+\\square$.',
        parts: [{ label: 'Number at the end of $5(x+2)^2$', value: 20 }, { label: 'Number in the box', value: -17 }, { label: '$x$ at the lowest point', value: -2 }],
        slip: 'The 5 multiplies the whole square, so it multiplies the 4 on the end too.',
        solution: '$5(x+2)^2=5(x^2+4x+4)=5x^2+20x+20$\nYou want 3 at the end, not 20. $3-20=-17$.\n$5x^2+20x+3=5(x+2)^2-17$\nThe lowest value is $-17$, at $x=-2$.',
      },
    },
    {
      first: {
        id: 'm1-price', kind: 'Set the best price',
        prompt: 'A ping pong club sells shirts. At 8 dollars each, 60 people buy one. For every dollar added to the price, 5 fewer people buy. Let $x$ be the dollars added. Write the income as a rule, then find the price that brings in the most.',
        parts: [{ label: 'Number in front of $x^2$ in the rule', value: -5 }, { label: 'Best price (dollars)', value: 10 }, { label: 'Most income (dollars)', value: 500 }],
        slip: 'Income is price times buyers: (8 + x)(60 − 5x). And x is the dollars added, so the price is 8 more than x.',
        solution: 'Price is $8+x$. Buyers are $60-5x$.\n$(8+x)(60-5x)=480-40x+60x-5x^2=-5x^2+20x+480$\n$=-5(x^2-4x+4)+20+480$\n$=-5(x-2)^2+500$\nThe most is 500 dollars, when 2 dollars are added. The price is 10 dollars.',
      },
      again: {
        id: 'm1-price-b', kind: 'The biggest product',
        prompt: 'Two numbers add up to 14. One is $x$, so the other is $14-x$. Write their product as $-(x-h)^2+k$.',
        parts: [{ label: '$h$', value: 7 }, { label: '$k$', value: 49 }, { label: 'Can the product be 50?', options: ['Yes', 'No'], value: 'No' }],
        slip: 'Take the minus sign out first: −(x² − 14x). Then fill the corner inside that bracket.',
        solution: '$x(14-x)=-x^2+14x=-(x^2-14x)$\nHalf of 14 is 7, and $7^2=49$. Inside the bracket it counts as $-49$, so add 49 back.\n$-(x^2-14x+49)+49=-(x-7)^2+49$\nThe product is never more than 49. It is 49 when both numbers are 7.',
      },
    },
  ],
  say: {
    prompt: 'A classmate asks: “You add 9 and then take 9 away. Doesn’t that do nothing?” Pick the best answer.',
    options: ['It keeps both sides of the equation balanced', 'The value stays the same, but part of it is now a square', 'It slides the parabola so its lowest point is at zero'],
    answer: 'The value stays the same, but part of it is now a square',
    model: 'Adding 9 and taking 9 away changes nothing, so it is still the same rule. But x² + 6x + 9 folds into (x + 3)², and a square is never below zero. That shows the lowest point without a graph.',
  },
  done: 'You can take any quadratic and read off its highest or lowest point.',
  next: 'Next in Math: you know the top of the throw, so find when it lands.',
  later: [
    {
      id: 'm1-later-1', kind: 'What is your first line?',
      prompt: 'A test says: “Find the minimum value of $y=3x^2-24x+40$. Show your work.” Pick your first line, then finish it.',
      parts: [{ label: 'First line', options: ['y = 3(x² − 24x) + 40', 'y = 3(x² − 8x) + 40', 'y = 3(x² − 8x + 40)'], value: 'y = 3(x² − 8x) + 40' }, { label: 'Minimum value', value: -8 }],
      slip: 'Take the 3 out of the first two terms only. The 40 waits outside.',
      solution: '$y=3(x^2-8x)+40$\n$y=3(x^2-8x+16)-48+40$\n$y=3(x-4)^2-8$\nThe minimum value is $-8$.',
    },
    {
      id: 'm1-later-2', kind: 'A leap',
      prompt: 'A dolphin’s height is $-2t^2+10t-9$ metres after $t$ seconds. Below zero means underwater. When is it highest, and how high does it get?',
      parts: [{ label: 'Time (s)', value: 2.5 }, { label: 'Height (m)', value: 3.5 }],
      slip: 'Half of 5 is 2.5, and that is fine. The corner is 2.5² = 6.25, and the −2 outside multiplies it.',
      solution: '$-2(t^2-5t)-9$\n$-2(t^2-5t+6.25)+12.5-9$\n$-2(t-2.5)^2+3.5$\nIt is highest at 2.5 s, 3.5 m above the water.',
    },
    {
      id: 'm1-later-3', kind: 'Read it carefully',
      prompt: 'Someone looks at $y=2(x-3)^2+5$ and says it crosses the $y$-axis at 5. Where does it really cross, and what does the 5 tell you?',
      parts: [{ label: 'Crosses the $y$-axis at $y=$', value: 23 }, { label: 'The 5 is', options: ['how steep the curve is', 'the lowest value of y', 'the x of the lowest point'], value: 'the lowest value of y' }],
      slip: 'On the y-axis, x is 0. Put 0 in for x and keep the square.',
      solution: 'At $x=0$: $y=2(0-3)^2+5=2(9)+5=23$.\nThe square takes the value 0 at $x=3$, and there $y=5$. So 5 is the lowest value.\nThe last number is the $y$-intercept only when the rule is multiplied out: $2x^2-12x+23$.',
    },
  ],
  from: ['mcr-11-review-u3a'],
};
