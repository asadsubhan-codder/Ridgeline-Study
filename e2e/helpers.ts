import type { Page } from '@playwright/test';

export const sizes = [{ name: 'wide', width: 1440, height: 900 }, { name: 'phone', width: 375, height: 812 }] as const;
/** Set SHOTS to keep the screenshots somewhere else. */
export const shots = process.env.SHOTS ?? 'test-results/shots';

/** Everything that would look broken. Call `look` on each screen; `problems` must end up empty. */
export function watch(page: Page) {
  const problems: string[] = [];
  const videoNoise = /youtube|doubleclick|googlevideo|play\.google|ytimg/i;
  page.on('console', (message) => {
    if (message.type() === 'error' && !videoNoise.test(message.text() + message.location().url)) problems.push(`console: ${message.text().slice(0, 200)}`);
  });
  page.on('pageerror', (error) => problems.push(`page error: ${error.message}`));
  async function look(where: string) {
    const found = await page.evaluate(() => {
      const out: string[] = [];
      if (document.documentElement.scrollWidth > innerWidth) out.push('the page scrolls sideways');
      const sheet = document.querySelector('.sheet-body');
      if (sheet && sheet.scrollWidth > sheet.clientWidth + 1) out.push('the sheet scrolls sideways');
      if (document.querySelector('.katex-error')) out.push('KaTeX error');
      // Read the words as a person sees them, without the hidden copy KaTeX keeps for screen readers.
      const hidden = [...document.querySelectorAll<HTMLElement>('.katex-mathml')];
      hidden.forEach((item) => { item.style.display = 'none'; });
      const words = document.body.innerText + [...document.querySelectorAll('option')].map((item) => item.textContent).join(' ');
      hidden.forEach((item) => { item.style.display = ''; });
      const raw = /.{0,30}[$\\].{0,30}/.exec(words);
      if (raw) out.push(`raw maths on screen: ${raw[0]}`);
      for (const item of document.querySelectorAll<HTMLElement>('.model .controls *, .model .readout, .slider, .slide-control')) {
        const own = [...item.childNodes].some((node) => node.nodeType === 3 && node.textContent!.trim());
        if (own && item.offsetParent && parseFloat(getComputedStyle(item).fontSize) < 15) out.push(`small text under a model: ${item.textContent!.slice(0, 30)}`);
      }
      return out;
    });
    problems.push(...found.map((item) => `${where}: ${item}`));
  }
  return { problems, look };
}
