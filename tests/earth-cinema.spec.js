import {test,expect} from '@playwright/test';
test.use({reducedMotion:'no-preference'});
for(const width of [1440,390])test(`reference Earth clip plays, loops and resets on replay at ${width}`,async({page})=>{
 await page.setViewportSize({width,height:844});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');await expect(page.locator('.launch-sequence')).toHaveAttribute('data-phase','ready');
 const video=page.locator('.earth-cinema-video');await expect.poll(()=>video.evaluate(v=>v.readyState)).toBeGreaterThanOrEqual(2);
 expect(await video.evaluate(v=>({width:v.videoWidth,height:v.videoHeight,loop:v.loop,muted:v.muted,rate:v.playbackRate}))).toEqual({width:1920,height:1080,loop:true,muted:true,rate:.68});
 const before=await video.evaluate(v=>v.currentTime);await expect.poll(()=>video.evaluate(v=>v.currentTime)).toBeGreaterThan(before+.15);
 await video.evaluate(v=>{v.currentTime=v.duration-.15;});await expect.poll(()=>video.evaluate(v=>v.currentTime)).toBeLessThan(1.5);
 const old=await video.elementHandle();await page.getByRole('button',{name:'Skip intro'}).click();await expect(video).toHaveCount(0);expect(await old.evaluate(v=>v.paused)).toBe(true);
 await page.getByRole('button',{name:'Back to space'}).click();await expect(page.locator('.launch-sequence')).toHaveAttribute('data-phase','ready');await expect(video).toBeVisible();expect(await video.evaluate(v=>v.currentTime)).toBeLessThan(2);
 await page.emulateMedia({reducedMotion:'reduce'});await expect(page.locator('.launch-sequence')).toHaveCount(0);expect(errors).toEqual([]);
});
