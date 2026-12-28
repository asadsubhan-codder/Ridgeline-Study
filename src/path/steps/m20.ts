import type { Step } from '../types';

export const m20: Step = {
  id: 'm20', subject: 'math', fills: ['m20'], minutes: 29,
  title: 'Write the equation of a wheel',
  idea: 'Find the middle, the swing and the period first, then choose sine or cosine by where the wave starts.',
  guess: {
    prompt: 'You get on a big wheel at the very bottom. You want an equation for your height. Which wave already starts the way you do?',
    options: ['A sine wave', 'A cosine wave', 'A cosine wave turned upside down'], answer: 'A cosine wave turned upside down',
    reveal: 'Sine starts in the middle. Cosine starts at the top. Turn cosine upside down and it starts at the bottom, like you. Pick the one that fits the start and you need no slide at all.',
  },
  scene: { type: 'sinefit', base: 'cos', target: { a: -2, k: 2, c: 1 } },
  touch: {
    ask: 'The dashed wave starts at the bottom. Move the sliders until your wave covers it.',
    saw: 'The dashed wave goes from −1 to 3, so its middle is 1 and its swing is 2. It starts at the bottom, so a is −2. It repeats every 180°, and 360 ÷ 180 gives k = 2: y = −2 cos 2x + 1.',
  },
  problems: [
    {
      first: {
        id: 'm20-wheel', kind: 'From the story to the equation',
        prompt: 'The lowest point of a big wheel is 1 m above the ground and the highest is 21 m. One turn takes 60 seconds. You get on at the bottom at $t=0$. Your height is $h=a\\cos(kt)+c$, with the angle in degrees. Find $a$, $k$ and $c$. Then find your height after 20 seconds.',
        start: ['$k=360\\div$ period. It says how many degrees you turn each second.', 'The start is at the bottom, so $a$ is negative.'],
        parts: [{ label: '$a$', value: -10 }, { label: '$k$', value: 6 }, { label: '$c$', value: 11 }, { label: 'Height after 20 s (m)', value: 16 }],
        slip: 'c is the middle of 1 and 21. a is how far it is from there to the top, with a minus because you start at the bottom.',
        solution: '$c=\\frac{1+21}{2}=11$. The swing is $21-11=10$, and you start at the bottom, so $a=-10$.\n$k=360\\div60=6$ degrees each second.\n$h=-10\\cos(6t)+11$\nAt $t=20$: $\\cos120^\\circ=-\\frac12$, so $h=-10\\left(-\\frac12\\right)+11=16$ m.',
      },
      again: {
        id: 'm20-wheel-b', kind: 'It starts level with the centre',
        prompt: 'A water wheel has a radius of 6 m and its centre is 8 m up. One turn takes 36 seconds. At $t=0$ a mark on its rim is level with the centre and going up. Its height is $h=6\\sin(kt)+8$. Find $k$, then the height after 3 seconds and after 21 seconds.',
        parts: [{ label: '$k$', value: 10 }, { label: 'Height after 3 s (m)', value: 11 }, { label: 'Height after 21 s (m)', value: 5 }],
        slip: 'After 3 seconds it has turned 3 × 10 = 30 degrees. sin 30° is a half.',
        solution: '$k=360\\div36=10$\n$t=3$: $6\\sin30^\\circ+8=3+8=11$ m\n$t=21$: $6\\sin210^\\circ+8=-3+8=5$ m\nIt starts in the middle and goes up, and that is what sine does.',
      },
    },
    {
      first: {
        id: 'm20-when', kind: 'When does it get there?',
        prompt: 'The depth of the water in a harbour is $d=3\\cos(30t)+7$ metres, $t$ hours after midnight, with the angle in degrees. A boat needs 5.5 m. When does the depth first drop to 5.5 m, and when is it back at 5.5 m?',
        parts: [{ label: '$\\cos(30t)$ has to equal', value: -0.5 }, { label: 'First at $t=$', value: 4 }, { label: 'Back at $t=$', value: 8 }],
        slip: 'Get the cosine alone first: take away 7, then divide by 3. A cosine gives two angles on every turn.',
        solution: '$3\\cos(30t)+7=5.5$ gives $\\cos(30t)=-0.5$.\nThe angles with that cosine are $120^\\circ$ and $240^\\circ$.\n$30t=120$ gives $t=4$, and $30t=240$ gives $t=8$.\nThe boat has to wait from 4:00 to 8:00.',
      },
      again: {
        id: 'm20-when-b', kind: 'Two waves in one turn',
        prompt: 'Find both angles from $0^\\circ$ to $360^\\circ$ where $y=4\\sin(2x)+1$ is equal to 5.',
        parts: [{ label: '$\\sin(2x)$ has to equal', value: 1 }, { label: 'First $x$ (degrees)', value: 45 }, { label: 'Second $x$ (degrees)', value: 225 }],
        slip: 'Find 2x first and halve it. Then go on by one whole period, which is 180° here.',
        solution: '$4\\sin(2x)=4$, so $\\sin(2x)=1$. That happens at $2x=90^\\circ$, so $x=45^\\circ$.\nThe period is $360^\\circ\\div2=180^\\circ$, so it happens again at $45^\\circ+180^\\circ=225^\\circ$.',
      },
    },
    {
      first: {
        id: 'm20-two', kind: 'Two points are enough',
        prompt: 'A wave has a top at $(45^\\circ,9)$. The next bottom is at $(135^\\circ,1)$. Write it as $y=a\\cos\\left(k(x-d)\\right)+c$ with $a$ positive and the smallest slide to the right.',
        parts: [{ label: '$a$', value: 4 }, { label: '$k$', value: 2 }, { label: '$d$ (degrees)', value: 45 }, { label: '$c$', value: 5 }],
        slip: 'From a top to the next bottom is half a period. A cosine starts at a top, so slide it to where the top is.',
        solution: '$c=\\frac{9+1}{2}=5$ and $a=9-5=4$.\nHalf a period is $135^\\circ-45^\\circ=90^\\circ$, so the period is $180^\\circ$ and $k=2$.\nThe top is at $45^\\circ$, so $d=45^\\circ$.\n$y=4\\cos\\left(2(x-45^\\circ)\\right)+5$\nThe same wave goes up through its axis at $0^\\circ$, so $y=4\\sin(2x)+5$ is right too.',
      },
      again: {
        id: 'm20-two-b', kind: 'A year of weather',
        prompt: 'In one town the warmest day is day 200, at 25 °C. The coldest day is half a year later, at $-5$ °C. A year is 365 days. The temperature is $T=a\\cos\\left(k(n-d)\\right)+c$ on day $n$. Find $a$, $c$ and $d$.',
        parts: [{ label: '$a$', value: 15 }, { label: '$c$', value: 10 }, { label: '$d$', value: 200 }],
        slip: 'A cosine starts at its top. On which day is the top?',
        solution: '$c=\\frac{25+(-5)}{2}=10$ and $a=25-10=15$.\nThe top is on day 200, so $d=200$.\n$k$ would be $\\frac{360}{365}$, just under 1 degree a day.',
      },
    },
  ],
  say: {
    prompt: 'A classmate asks: “How do I know if it’s sine or cosine?” Pick the best answer.',
    options: ['Look at where the wave starts', 'Sine is for wheels and cosine is for water', 'Use sine when the period is shorter than 360°'],
    answer: 'Look at where the wave starts',
    model: 'They are the same wave with different starts. At the top, use cosine. At the bottom, use cosine with a minus. In the middle going up, use sine. Any of them can work with a slide, but the one that fits the start needs none.',
  },
  done: 'You can write the equation of a wave from a story, and ask it when.',
  next: 'Next in Math: put a power on a graph and find the floor it never touches.',
  later: [
    {
      id: 'm20-later-1', kind: 'What is your first line?',
      prompt: 'A wheel goes between 2 m and 30 m high and turns once every 90 seconds. You start at the top. Pick the line that finds $k$. Then find your height after 30 seconds.',
      parts: [{ label: 'First line', options: ['k = 90 ÷ 360', 'k = 360 ÷ 90', 'k = 90'], value: 'k = 360 ÷ 90' }, { label: 'Height (m)', value: 9 }],
      slip: 'k is how many degrees you turn each second. Then h = a cos(kt) + c, with a positive because you start at the top.',
      solution: '$k=360\\div90=4$\n$c=\\frac{2+30}{2}=16$ and $a=14$.\n$h=14\\cos(4\\times30)^\\circ+16=14\\left(-\\frac12\\right)+16=9$ m',
    },
    {
      id: 'm20-later-2', kind: 'A weight on a spring',
      prompt: 'A weight on a spring is $y=5\\sin(180t)$ cm from its resting place after $t$ seconds, with the angle in degrees. How long does one bounce take, down and back up to the same place? Where is it after half a second? After the start, how many times does it pass through its resting place up to and including $t=4$?',
      parts: [{ label: 'Period (s)', value: 2 }, { label: '$y$ at $t=0.5$ (cm)', value: 5 }, { label: 'Times through the resting place', value: 4 }],
      slip: 'Period is 360 ÷ 180. A sine wave crosses its axis twice in every period.',
      solution: 'Period: $360\\div180=2$ seconds\n$t=0.5$: $5\\sin90^\\circ=5$ cm\nIt is back in the middle every second: at 1, 2, 3 and 4 seconds. That is 4 times.',
    },
    {
      id: 'm20-later-3', kind: 'Find what went wrong',
      prompt: 'A wave goes between 3 and 15 and has a period of $120^\\circ$. Someone writes $y=15\\sin(3x)+3$. How high does their wave really go? What should $a$ and $c$ be?',
      parts: [{ label: 'Their wave goes up to', value: 18 }, { label: 'Right $a$', value: 6 }, { label: 'Right $c$', value: 9 }],
      slip: 'They used the top as the swing and the bottom as the middle.',
      solution: 'Their top is $3+15=18$.\nThe middle of 3 and 15 is 9, so $c=9$. From there to the top is $15-9=6$, so $a=6$.\n$y=6\\sin(3x)+9$. Their 3 in front of $x$ was right: $360\\div120=3$.',
    },
  ],
  from: ['mcr-07-equation', 'mcr-09-modelling'],
};
