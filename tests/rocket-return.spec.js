import { test, expect } from '@playwright/test';
test.beforeEach(async ({page}) => {
  await page.addInitScript(() => sessionStorage.setItem('atharva-universe-entered','1'));
});
for (const [width,height] of [[1440,900],[390,844]]) {
  test(`rocket offers a launch at the bottom and flies home at ${width}`, async ({page}) => {
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.setViewportSize({width,height});
    await page.goto('/');
    await page.evaluate(() => scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
    const launch=page.getByRole('link',{name:'Launch to top',exact:true});
    await expect(launch).toBeVisible();
    await expect(launch.locator('.rocket-return-label')).toHaveCSS('opacity','1');
    await page.screenshot({path:`.qa/rocket-ready-${width}.png`});
    await launch.click();
    const rocket=page.locator('.rocket-return');
    await expect(rocket).toHaveAttribute('data-phase','igniting');
    await expect(rocket).toHaveAttribute('data-phase','flying');
    await expect(rocket.locator('.rocket-exhaust')).toHaveCSS('opacity','1');
    await page.screenshot({path:`.qa/rocket-boost-${width}.png`});
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    await expect(rocket).toBeHidden();
    await expect(page).toHaveURL(/#home$/);
    await expect(page.locator('#home')).toBeFocused();
  });
}
test('manual scrolling cancels a launch and reduced motion returns immediately',async ({page}) => {
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/');
  await page.evaluate(() => scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
  await page.getByRole('link',{name:'Launch to top',exact:true}).click();
  await expect(page.locator('.rocket-return')).toHaveAttribute('data-phase','flying');
  await page.mouse.wheel(0,120);
  await expect(page.locator('.rocket-return')).toHaveAttribute('data-phase','idle');
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(500);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('.rocket-return').click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator('.rocket-return')).toBeHidden();
});
