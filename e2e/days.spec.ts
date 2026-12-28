import { expect, test } from '@playwright/test';

for (const [day, width] of [['2030-04-02', 390], ['2031-11-29', 1280]] as const) {
  test('a new learner starts on ' + day, async ({page}) => {
    await page.setViewportSize({width, height: 850});
    await page.clock.install({time: new Date(day + 'T12:00:00')});
    await page.addInitScript(() => localStorage.setItem('ridgeline-ask', '["Math"]'));
    await page.goto('/');
    await expect(page.locator('a[href="#/go/e1"]')).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('ridgeline-general-start'))).toBe(day);
    expect(await page.evaluate(() => localStorage.getItem('ridgeline-general-ask'))).toBeNull();
    await page.goto('/#/plan');
    await page.getByText('Show the whole route').click();
    await expect(page.locator('.route-list li')).toHaveCount(33);
    await expect(page.locator('main')).not.toContainText(/9:00 AM|exam,|20[0-9]{2}/);
    await page.clock.fastForward(86400000);
    await page.reload();
    await expect(page.getByText('Show the whole route')).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('ridgeline-general-start'))).toBe(day);
    expect(await page.evaluate(async () => (await indexedDB.databases()).map(db => db.name))).toContain('ridgeline-general-v1');
  });
}
