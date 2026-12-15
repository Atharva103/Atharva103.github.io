import {test,expect} from '@playwright/test';
test.use({reducedMotion:'no-preference'});
for(const width of [1440,390])test(`scroll scrubs a held full-screen shot at ${width}`,async({page})=>{
 await page.setViewportSize({width,height:844});await page.addInitScript(()=>sessionStorage.setItem('atharva-universe-entered','1'));await page.goto('/');
 const scene=page.locator('#about > .film-chapter'),stage=scene.locator('.film-stage'),title=scene.locator('.film-title'),camera=page.locator('.interior-atmosphere');
 const box=await scene.evaluate(n=>({top:n.getBoundingClientRect().top+scrollY,height:n.offsetHeight}));
 const scrub=async p=>{await page.evaluate(({top,height,p})=>scrollTo({top:top+height*p,behavior:'instant'}),{...box,p});await expect.poll(async()=>Number(await scene.getAttribute('data-progress'))).toBeCloseTo(p,1);};
 await scrub(.2);const first=await title.boundingBox();await expect(stage).toHaveCSS('position','sticky');await expect(scene.locator('.film-composition')).toHaveCSS('opacity','1');await page.screenshot({path:`.qa/held-shot-${width}-a.png`});const before=Number(await camera.getAttribute('data-camera'));
 await scrub(.4);const held=await title.boundingBox();expect(Math.abs(first.y-held.y)).toBeLessThan(3);await expect.poll(async()=>Number(await camera.getAttribute('data-camera'))).toBeGreaterThan(before+.4);await page.screenshot({path:`.qa/held-shot-${width}-b.png`});
 await scrub(.68);expect(Number(await scene.locator('.film-composition').evaluate(n=>getComputedStyle(n).opacity))).toBeLessThan(.6);
 await scrub(.3);await expect(scene.locator('.film-composition')).toHaveCSS('opacity','1');
 await scene.getByRole('link',{name:'Skip this scene'}).click();await expect(page).toHaveURL(/#about-content$/);await expect(page.locator('#about-content h2')).toBeInViewport();
 await page.emulateMedia({reducedMotion:'reduce'});await expect(scene).toBeHidden();await expect(page.locator('.film-chapter:visible')).toHaveCount(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
});
