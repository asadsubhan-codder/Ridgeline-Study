/** Plays every step that exists, start to finish, with one miss, on a laptop and a phone. */
import { expect, test, type Locator, type Page } from '@playwright/test';
import { readdirSync } from 'node:fs';
import type { Problem, Step } from '../src/path/types';
import { shots, sizes, watch } from './helpers';

const ids = readdirSync('src/path/steps').flatMap((file) => /^([em]\d+)\.ts$/.exec(file)?.[1] ?? [])
  .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));

/** A right program for each code task. A new task without one here is run once and skipped. */
const programs: Record<string, string> = {
  e3: 'int score = 0;\nvoid setup() {\n}\nvoid loop() {\n  int reading = analogRead(A0);\n  if (reading < 500) {\n    score = 1;\n  } else {\n    score = 0;\n  }\n}\n',
  e4: 'int score = 0;\nbool before = false;\nvoid setup() {\n}\nvoid loop() {\n  int reading = analogRead(A0);\n  bool covered = reading < 500;\n  if (covered && !before) {\n    score++;\n  }\n  before = covered;\n}\n',
  e12: `int winner = 0;
void setup() {
}
void loop() {
  int a = analogRead(A0);
  int b = analogRead(A1);
  bool inA = a <= 428;
  bool inB = b <= 428;
  winner = 0;
  if (inA && (!inB || a > b)) {
    winner = 1;
  }
  if (inB && (!inA || b > a)) {
    winner = 2;
  }
}
`,
  e9: `int scoreA = 0;
int scoreB = 0;
int winner = 0;
bool beforeA = false;
bool beforeB = false;
void setup() {
}
void loop() {
  bool coveredA = analogRead(A0) < 500;
  bool coveredB = analogRead(A1) < 500;
  if (winner == 0) {
    if (coveredA && !beforeA) {
      scoreA++;
    }
    if (coveredB && !beforeB) {
      scoreB++;
    }
    if (scoreA >= 11 && scoreA - scoreB >= 2) {
      winner = 1;
    }
    if (scoreB >= 11 && scoreB - scoreA >= 2) {
      winner = 2;
    }
  }
  beforeA = coveredA;
  beforeB = coveredB;
}
`,
};

async function answer(page: Page, problem: Problem, right: boolean) {
  const parts = page.locator('.answer-form .answer-parts label');
  await expect(parts).toHaveCount(problem.parts.length);
  for (const [i, part] of problem.parts.entries()) {
    if ('options' in part) await parts.nth(i).locator('select').selectOption(right ? part.value : part.options.find((option) => option !== part.value)!);
    else await parts.nth(i).locator('input').fill('text' in part ? (right ? part.value : 'zz') : String(right ? part.value : part.value + 100));
  }
  await press(page.getByRole('button', { name: 'Check', exact: true }));
}

/** A button counts only if it can be seen where it is and clicked. */
async function press(button: Locator) {
  await expect(button).toBeInViewport();
  await button.click();
}

/** Works every control of a model, so whatever it waits for happens. */
async function play(page: Page, scene: NonNullable<Step['scene']>) {
  const model = page.locator('.column-side');
  for (const slider of await model.getByRole('slider').all()) for (const key of ['End', 'Home', 'PageUp', 'PageUp', 'PageUp', 'PageUp', 'PageUp', 'ArrowRight', 'End']) await slider.press(key);
  for (const cell of await model.locator('.kmap button').all()) await cell.click();
  for (const button of await model.locator('.controls button:not(.kmap button), .spot, .sensor-button').all()) for (let turn = 0; turn < 8 && await button.isEnabled(); turn++) await button.click();
  // The hole and the wall are single places on the curve.
  if (scene.type === 'hole') await model.getByRole('slider').fill(String(scene.holeAt));
}

for (const size of sizes) for (const id of ids) {
  test(`${id} plays through, ${size.name}`, async ({ page }) => {
    const step = (await import(`../src/path/steps/${id}.ts`) as Record<string, Step>)[id];
    const { problems, look } = watch(page);
    await page.setViewportSize(size);
    // A free weekday with one step planned, so no step counts as a second one.
    await page.clock.setFixedTime(new Date('2037-12-31T17:00:00'));
    await page.goto(`/#/go/${id}`);
    const shot = (name: string) => page.screenshot({ path: `${shots}/${size.name}-${id}-${name}.png` });
    const heading = page.locator('.sheet h1');
    const seen = async (name: string) => { await look(name); await shot(name); };
    const model = page.locator('.column-side :is(.model, .light-scene, .build-night)');

    await expect(heading).toHaveText('Guess first');
    if (step.scene) await expect(model, 'model at rest on the guess screen').toBeVisible();
    await seen('1guess');
    await page.locator('.choices label').first().click();
    await press(page.getByRole('button', { name: 'That’s my guess' }));

    if (step.touch || step.scene) {
      await expect(heading).toHaveText(/Now try it|Here’s what happens/);
      if (step.scene) {
        await expect(model, 'model').toBeVisible();
        await play(page, step.scene);
        await expect(page.locator('.reveal'), 'the model’s reveal appears once it has been used').toBeVisible();
      }
      await seen('2touch');
      await press(page.locator('.sheet .foot'));
    }
    if (step.clip) {
      await expect(heading).toHaveText(step.clip.title);
      await look('3clip');
      await press(page.getByRole('button', { name: 'I’ve watched it' }));
    }
    // A step with code to write or something to build asks two problems, the others three.
    const code = programs[id] !== undefined || !!step.bench;
    for (const [at, { first, again }] of step.problems.slice(0, code ? 2 : 3).entries()) {
      await expect(heading).toHaveText(first.kind);
      await look(`p${at + 1}`);
      await answer(page, first, at > 0);
      await expect(page.locator('.verdict')).toHaveClass(at > 0 ? /right/ : /notyet/);
      await seen(`4p${at + 1}${at > 0 ? '' : '-miss'}`);
      if (at === 0) {
        await expect(page.locator('.verdict'), '“Not yet” is in view').toBeInViewport();
        await press(page.getByRole('button', { name: 'Try one like it' }));
        await expect(heading).toHaveText(again.kind);
        await answer(page, again, true);
        await expect(page.locator('.verdict')).toHaveClass(/right/);
        await look('p1-again');
      }
      await press(page.locator('.sheet .foot'));
    }
    if (await page.locator('.code-box').or(page.locator('.choices')).or(page.locator('.bench-stuck')).first().waitFor().then(() => page.locator('.code-box').count())) {
      await press(page.getByRole('button', { name: 'Run it' }));
      if (programs[id]) {
        await expect(page.locator('.test'), 'only the first failing test is shown').toHaveCount(1);
        await expect(page.getByText(/^\d+ of \d+ pass$/)).toBeVisible();
        await expect(page.locator('.test').getByText('not yet')).toBeVisible();
        await expect(page.locator('.test h2').first(), 'results are in view after Run it').toBeInViewport();
        await seen('5code-wrong');
        await page.getByRole('textbox', { name: 'Your code' }).fill(programs[id]);
        await press(page.getByRole('button', { name: 'Run it' }));
        await expect(page.getByText('It works.')).toBeInViewport();
        await expect(page.locator('.test'), 'one example row').toHaveCount(1);
        await seen('5code-right');
        await press(page.getByRole('button', { name: 'Next' }));
      } else await press(page.getByRole('button', { name: 'Go on without passing' }));
    }
    if (step.bench) {
      await expect(heading).toHaveText(step.bench.title);
      await seen('5bench');
      await page.locator('.bench-stuck summary').click();
      await look('bench lines');
      await page.locator('.bench-stuck summary').click();
      for (const box of await page.locator('.bench-jobs input').all()) await box.check();
      await press(page.getByRole('button', { name: 'It works' }));
    }
    await expect(heading).toHaveText('Say it back');
    await look('say');
    await page.locator('.choices label').nth(step.say.options.indexOf(step.say.answer)).click();
    await press(page.getByRole('button', { name: 'Check' }));
    await expect(page.locator('.verdict')).toHaveClass(/right/);
    await press(page.getByRole('button', { name: 'Finish' }));
    await expect(heading).toHaveText(step.done);
    if (id === 'e9') await expect(page.getByText('Running on your code.'), 'build night runs the learner’s own lines').toBeVisible();
    await seen('6done');
    await press(page.getByRole('link', { name: 'Back to the table' }));
    await expect(page.locator('.court h1')).toBeVisible();
    await look('home');
    expect(problems).toEqual([]);
  });
}
