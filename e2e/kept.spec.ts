/** The older parts that are still in the app: training, focus, XP and the full lessons. */
import { expect, test } from '@playwright/test';

test('records training and a focus block across a reload', async ({ page }) => {
  await page.clock.install({ time: new Date(2038, 0, 11, 12) });
  await page.goto('/#/more');
  await page.getByRole('link', { name: /^Train/ }).click();
  await page.getByRole('button', { name: 'Add a habit' }).click();
  await page.getByRole('textbox', { name: 'Habit name' }).fill('Read');
  await page.getByRole('button', { name: 'Save habit' }).click();
  await page.getByRole('button', { name: 'Read', exact: true }).click();
  await page.getByRole('button', { name: 'Start today’s plan' }).click();
  await page.getByRole('button', { name: 'Log set' }).first().click();
  await page.getByRole('button', { name: 'Finish workout' }).click();
  await expect(page.getByRole('heading', { name: 'Workout history' })).toBeVisible();
  await page.goto('/#/focus');
  await page.getByRole('button', { name: 'Start focus and open lesson' }).click();
  await expect(page).not.toHaveURL(/#\/focus/);
  await page.clock.setSystemTime(new Date(2038, 0, 11, 12, 26));
  await page.reload();
  await page.goto('/#/focus');
  await expect(page.getByText('1 focus block finished today')).toBeVisible();
  await page.goto('/#/climb');
  await expect(page.getByText('40 XP earned', { exact: false })).toBeVisible();
});

test('opens an old lesson from the Library and resumes it after a reload', async ({ page }) => {
  await page.clock.install({ time: new Date(2038, 0, 10, 12) });
  await page.goto('/#/library');
  await page.getByRole('link', { name: /Series, parallel and mixed circuits/ }).click();
  await expect(page.getByRole('heading', { name: 'Series, parallel and mixed circuits', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Start the check' }).click();
  await expect(page.getByRole('button', { name: 'Start the check' })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Series, parallel and mixed circuits', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Start the check' })).toHaveCount(0);
});
