import type { Step } from '../types';

export const m9: Step = {
  id: 'm9', subject: 'math', fills: ['m9'], minutes: 27,
  title: 'Work out how fast it grows or fades',
  idea: 'Find what it multiplies by each time and how many times that happens, and you have the whole story.',
  guess: {
    prompt: 'Lily pads double every day. On day 30 they cover the whole pond. On which day did they cover half of it?',
    options: ['Day 15', 'Day 25', 'Day 29'], answer: 'Day 29',
    reveal: 'It doubles every day, so one day before it was full, it was half full. Most of the growing happens right at the end.',
  },
  scene: { type: 'decay', start: 96, half: 4, unit: 'hours' },
  touch: {
    ask: 'Move time forward. See how long it takes for half of the dots to go, and then for half of what is left.',
    saw: '96, 48, 24, 12. Every 4 hours, half of what is left goes. So the question is always how many halvings fit into the time. In 20 hours there are 20 ÷ 4 = 5 of them.',
  },
  clip: { id: '0BSaMH4hINY', title: 'Slow, slow, then full', author: 'Generally Interested', start: 13, end: 115, look: 'how full the pond is one step before the end.' },
  problems: [
    {
      first: {
        id: 'm9-half', kind: 'Count the halvings',
        prompt: 'There are 240 mg of a medicine in someone’s blood. 18 hours later there are 30 mg. How long does it take to halve? How much is left 30 hours after the start?',
        start: ['Keep halving until you get there: 240, 120, 60, 30.', 'That is 3 halvings, and they took 18 hours.'],
        parts: [{ label: 'Time to halve (hours)', value: 6 }, { label: 'Left after 30 hours (mg)', value: 7.5 }],
        slip: 'Share the 18 hours between the 3 halvings. Then count how many halvings fit into 30 hours from the start.',
        solution: '$18\\div3=6$ hours for each halving. This is called the half-life.\nIn 30 hours there are $30\\div6=5$ halvings.\n$240\\left(\\frac12\\right)^5=240\\div32=7.5$ mg\nThe whole rule is $240\\left(\\frac12\\right)^{\\frac t6}$. The $\\frac t6$ counts the halvings.',
      },
      again: {
        id: 'm9-half-b', kind: 'Count the doublings',
        prompt: '3 people know a secret. The number who know it doubles every 20 minutes. How many know it after 2 hours?',
        parts: [{ label: 'Doublings in 2 hours', value: 6 }, { label: 'People who know', value: 192 }],
        slip: 'Make the units match first. 2 hours is 120 minutes.',
        solution: '$120\\div20=6$ doublings\n$3\\times2^6=3\\times64=192$ people',
      },
    },
    {
      first: {
        id: 'm9-rate', kind: 'Find the rate',
        prompt: 'A channel grows by the same percent every month. In 3 months it goes from 500 subscribers to 864. What percent is that each month?',
        start: ['Growing 5% means multiplying by 1.05. Losing 5% means multiplying by 0.95.'],
        parts: [{ label: '3 months multiply it by', value: 1.728 }, { label: '1 month multiplies it by', value: 1.2 }, { label: 'Percent each month', value: 20 }],
        slip: 'Three equal steps multiply together, so you have to undo a cube, not divide by 3. The power ⅓ does that.',
        solution: '$864\\div500=1.728$\n$b^3=1.728$, so $b=1.728^{\\frac13}=1.2$\nTimes 1.2 means all of it plus 0.2 more. That is 20% each month.\nCheck: 500, 600, 720, 864.',
      },
      again: {
        id: 'm9-rate-b', kind: 'The same thing, going down',
        prompt: 'A phone costs 1000 dollars new. After 3 years it is worth 343 dollars. It loses the same percent every year. What percent?',
        parts: [{ label: '1 year multiplies it by', value: 0.7 }, { label: 'Percent lost each year', value: 30 }],
        slip: '0.7 is the part that is left. The question asks for the part that went.',
        solution: '$343\\div1000=0.343$\n$b^3=0.343$, so $b=0.7$\n70% is left each year, so 30% is lost.\nCheck: 1000, 700, 490, 343.',
      },
    },
    {
      first: {
        id: 'm9-start', kind: 'Run it backwards',
        prompt: 'Bacteria double every 15 minutes. After 2 hours there are 12 800 of them. How many were there at the start? How many minutes after the start were there 3 200?',
        parts: [{ label: 'Doublings in 2 hours', value: 8 }, { label: 'Number at the start', value: 50 }, { label: 'Minutes until 3 200', value: 90 }],
        slip: 'Turn the 2 hours into 15-minute steps. Going back in time halves the number at each step.',
        solution: '2 hours is 120 minutes, and $120\\div15=8$ doublings.\n$a\\times2^8=12800$, so $a=12800\\div256=50$.\n12 800, 6 400, 3 200 is 2 steps back from the end, so 30 minutes earlier.\n$120-30=90$ minutes. Check: $50\\times2^6=3200$.',
      },
      again: {
        id: 'm9-start-b', kind: 'What did it cost new?',
        prompt: 'A bike loses 20% of its value every year. After 3 years it is worth 512 dollars. What did it cost new?',
        parts: [{ label: '1 year multiplies it by', value: 0.8 }, { label: 'Price when new (dollars)', value: 1000 }],
        slip: 'Going back in time divides by 0.8. Adding 20% back on is not the same thing.',
        solution: 'Losing 20% leaves 80%, so each year is times 0.8.\n$a(0.8)^3=512$\n$a=512\\div0.512=1000$ dollars\nCheck: 1000, 800, 640, 512.',
      },
    },
  ],
  say: {
    prompt: 'A classmate says: “It lost 20% two years in a row, so it lost 40%.” Pick the best answer.',
    options: ['No, the second 20% is taken from a smaller amount', 'Yes, percents add up as long as the rate stays the same', 'No, the second year only takes off half as much as the first'],
    answer: 'No, the second 20% is taken from a smaller amount',
    model: 'Start with 100. The first year takes 20 and leaves 80. The second year takes 20% of 80, which is 16, and leaves 64. That is 100 × 0.8 × 0.8. It lost 36%, not 40%. Equal percents multiply. They don’t add.',
  },
  done: 'From two readings you can find the rate, the half-life, or where it all started.',
  next: 'Next in Math: fractions with x in them, and what you are allowed to cancel.',
  later: [
    {
      id: 'm9-later-1', kind: 'What is your first line?',
      prompt: 'A car loses 10% of its value every year. After 3 years it is worth 4374 dollars. Pick the first line for finding its price when new, then finish it.',
      parts: [{ label: 'First line', options: ['a = 4374(0.9)^3', '4374 = a(0.9)^3', '4374 = a(0.1)^3'], value: '4374 = a(0.9)^3' }, { label: 'Price when new (dollars)', value: 6000 }],
      slip: 'The price when new is the unknown start, a. After 3 years it has been multiplied by 0.9 three times.',
      solution: '$4374=a(0.9)^3$\n$0.9^3=0.729$\n$a=4374\\div0.729=6000$ dollars',
    },
    {
      id: 'm9-later-2', kind: 'Which one fades faster?',
      prompt: 'Medicine A halves every 3 hours. Medicine B loses 25% every hour. What percent of B is left after 3 hours? Which one fades faster?',
      parts: [{ label: 'B left after 3 hours (nearest percent)', value: 42 }, { label: 'Fades faster', options: ['A', 'B', 'they are the same'], value: 'B' }],
      slip: 'Losing 25% leaves 0.75. Do that three times, then compare it with a half.',
      solution: '$0.75^3=0.421875$, so about 42% of B is left.\nAfter the same 3 hours, 50% of A is left.\nB has less left, so B fades faster.',
    },
    {
      id: 'm9-later-3', kind: 'Late coffee',
      prompt: 'You take in 200 mg of caffeine at 3 PM. It halves every 5 hours. How many halvings fit in by 11 PM? How much is left?',
      parts: [{ label: 'Halvings', value: 1.6 }, { label: 'Left at 11 PM (nearest mg)', value: 66 }],
      slip: 'From 3 to 11 is 8 hours. The number of halvings doesn’t have to be whole.',
      solution: '$8\\div5=1.6$ halvings\n$200\\left(\\frac12\\right)^{1.6}\\approx66$ mg\nA third of it is still there at bedtime.',
    },
  ],
  from: ['mcr-15-review-u4b'],
};
