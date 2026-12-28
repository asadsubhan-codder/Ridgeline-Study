/** Three questions on paper after each Math step, from the review sheets handed out in class. Numbers only: nothing is copied. */
const unit = (n: number, questions: string) => `Unit ${n} Test Review, ${questions}`;
export const onPaper: Readonly<Record<string, string>> = {
  m17: unit(1, 'questions 1a, 5 and 6'),
  m1: unit(3, 'question 2a') + `. Then ${unit(2, 'question 1')}`,
  m2: unit(3, 'questions 2b and 4') + `. Then ${unit(2, 'question 2c')}`,
  m3: unit(3, 'questions 1a, 1e and 5'),
  m4: unit(1, 'questions 9a and 9b') + `. Then ${unit(3, 'question 7')}`,
  m5: unit(3, 'questions 3 and 8') + `. Then ${unit(1, 'question 4')}`,
  m6: unit(4, 'questions 1a, 1f and 1g'),
  m7: unit(4, 'questions 3, 5 and 7'),
  m8: unit(4, 'questions 6a, 8a and 8b'),
  m9: unit(4, 'questions 9, 10 and 11'),
  m10: unit(2, 'questions 3a, 5a and 5b'),
  m16: unit(2, 'questions 4a, 5c and 5d'),
  m11: unit(5, 'questions 2, 3a and 4a'),
  m12: 'Review 5.1 to 5.4 II (Solving Trigonometric Equations), questions c, d and e',
  m14: unit(5, 'questions 8, 9 and 12'),
  m15: unit(5, 'questions 6, 7b and 13'),
  m13: unit(5, 'questions 5a, 5b and 5c'),
};
/** Said when a Math step is finished. Steps without a review sheet yet say nothing. */
export const paperLine = (id: string) => onPaper[id] && `On paper, if you have 15 more minutes: ${onPaper[id]}. Check them against the solutions sheet.`;
