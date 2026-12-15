import {test,expect} from '@playwright/test';
test.use({reducedMotion:'no-preference'});
for(const width of [1440,390])test(`interior camera follows and retraces native scroll at ${width}`,async({page})=>{
 await page.setViewportSize({width,height:844});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');
 const scene=page.locator('.interior-atmosphere');
 await expect(page.locator('.launch-sequence')).toHaveAttribute('data-phase','ready');await expect(scene).not.toHaveAttribute('data-active');
 await page.getByRole('button',{name:'Skip intro'}).click();await expect(scene).toHaveAttribute('data-running','true');
 await page.evaluate(()=>scrollTo({top:1700,behavior:'instant'}));await expect.poll(async()=>Number(await scene.getAttribute('data-camera'))).toBeGreaterThan(1);
 await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await expect.poll(async()=>Number(await scene.getAttribute('data-camera'))).toBeLessThan(.06);
 await page.emulateMedia({reducedMotion:'reduce'});await expect(scene).toHaveAttribute('data-running','false');const time=await scene.getAttribute('data-time');await page.waitForTimeout(180);expect(await scene.getAttribute('data-time')).toBe(time);await page.emulateMedia({reducedMotion:'no-preference'});await expect(scene).toHaveAttribute('data-running','true');await expect.poll(async()=>Number(await scene.getAttribute('data-time'))).toBeGreaterThan(Number(time)+.1);
 await expect(page.getByRole('button',{name:/satellite/i})).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);expect(errors).toEqual([]);
});
