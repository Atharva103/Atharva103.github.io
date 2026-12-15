import { test, expect } from '@playwright/test';

test.use({ reducedMotion: 'no-preference' });
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('atharva-universe-entered', '1'));
});
for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`the inside sky stays alive through every chapter at ${width}`, async ({ page }) => {
    await page.setViewportSize({width, height});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('/');
    const sky = page.locator('.universe-background .living-starfield');
    await expect(page.locator('.living-starfield')).toHaveCount(1);
    await sky.evaluate(node => { window.__persistentSky = node; });
    for (const id of ['home','about','experience','skills','projects','achievements','certifications','contact']) {
      const section = page.locator(`#${id}`);
      await section.evaluate(node => node.scrollIntoView({behavior:'instant', block:'start'}));
      expect(await sky.evaluate(node => node === window.__persistentSky)).toBe(true);
      if (id !== 'home') await expect(section).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
      await expect(sky).toHaveAttribute('data-running','true');
      const before = Number(await sky.getAttribute('data-time') || 0);
      await expect.poll(async () => Number(await sky.getAttribute('data-time'))).toBeGreaterThan(before + .15);
      const size = await sky.evaluate(node => ({height:node.height, ratio:devicePixelRatio, width:document.documentElement.scrollWidth}));
      expect(size.height).toBeLessThanOrEqual((height + 101) * Math.min(size.ratio,2));
      expect(size.width).toBeLessThanOrEqual(width + 1);
      if (['home','experience','skills','projects','contact'].includes(id)) {
        await page.screenshot({path:`.qa/alive-${width}-${id}.png`});
      }
    }
    await expect(sky).toHaveAttribute('data-running','true');
    expect(errors).toEqual([]);
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect(sky).toHaveAttribute('data-running','false');
    await expect(sky).toBeVisible();
    const frozen = await sky.getAttribute('data-time');
    await page.waitForTimeout(150);
    expect(await sky.getAttribute('data-time')).toBe(frozen);
    await expect(page.locator('#contact h2')).toBeVisible();
    await page.emulateMedia({reducedMotion:'no-preference'});
    await expect(sky).toHaveAttribute('data-running','true');
    const resumed = Number(await sky.getAttribute('data-time'));
    await expect.poll(async () => Number(await sky.getAttribute('data-time'))).toBeGreaterThan(resumed + .1);
  });
}
