import { test, expect } from '@playwright/test';

test.describe('personal story phone layout',()=>{
 test.use({isMobile:true,hasTouch:true});
 for(const viewport of [{width:320,height:568},{width:430,height:932}]){
  test(`readable hero and touch navigation at ${viewport.width}x${viewport.height}`,async({page})=>{
   await page.setViewportSize(viewport);await page.goto('/#life');
   await expect(page.locator('.life-scene')).toHaveAttribute('data-foreground','ready',{timeout:15000});
   const title=await page.locator('.life-hero h1').evaluate(element=>{const range=document.createRange();range.selectNodeContents(element);const rect=range.getBoundingClientRect();return {left:rect.left,right:rect.right};});
   expect(title.left).toBeGreaterThanOrEqual(0);expect(title.right).toBeLessThanOrEqual(viewport.width);
   const tagline=await page.locator('.life-tagline').boundingBox();
   expect(tagline.y+tagline.height).toBeLessThan(viewport.height*.57);
   for(const button of await page.locator('.life-header button').all()){
    const box=await button.boundingBox();expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(viewport.width);
   }
   await page.screenshot({path:`.qa/life-phone-${viewport.width}x${viewport.height}.png`});
   for(const [name,id] of [['ABOUT','life-about'],['MOMENTS','life-moments'],['CONTACT','life-contact']]){
    await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
    await expect(page.locator('.life-header')).toBeVisible();
    await page.getByRole('button',{name,exact:true}).tap();await expect(page.locator(`#${id}`)).toBeInViewport();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
    await page.evaluate(()=>scrollTo({left:160,top:scrollY,behavior:'instant'}));
    expect(await page.evaluate(()=>scrollX)).toBe(0);
   }
   await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
   await expect(page.locator('#life-contact h2')).toBeInViewport();
   await expect(page.locator('.life-links')).toBeInViewport();
   await expect(page.locator('.life-footer small')).toBeInViewport();
   expect((await page.locator('#life-contact h2').boundingBox()).y).toBeGreaterThan(65);
  });
 }
});

for (const width of [1440, 390]) {
 test(`personal story scrolls from sunset to sky to night at ${width}`, async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if(message.type()==='error' && /THREE|WebGL|shader/i.test(message.text())) errors.push(message.text()); });
  await page.setViewportSize({ width, height: 844 });
  await page.goto('/#life');
  const scene = page.locator('.life-scene');
  await expect(scene).toHaveAttribute('data-rendered', 'true');
  await expect(scene).toHaveAttribute('data-foreground', 'ready');
  await expect(scene).toHaveAttribute('data-night', '0.000');
  expect(Number(await scene.getAttribute('data-sun-x'))).toBeCloseTo(width<700?.32:.5,2);
  expect(Number(await scene.getAttribute('data-sun-y'))).toBeCloseTo(.581,2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: `.qa/life-sunset-${width}.png` });
  await page.getByRole('button', { name: 'ABOUT', exact: true }).click();
  await expect.poll(async () => Number(await scene.getAttribute('data-camera'))).toBeGreaterThan(.9);
  await page.evaluate(()=>scrollTo({top:(document.documentElement.scrollHeight-innerHeight)*.42,behavior:'instant'}));
  await expect.poll(async()=>Number(await scene.getAttribute('data-night'))).toBeGreaterThan(.5);
  await page.screenshot({path:`.qa/life-stars-${width}.png`});
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(scene).toHaveAttribute('data-camera', '0.000');
  await expect(scene).toHaveAttribute('data-night', '1.000');
  await page.evaluate(()=>{document.documentElement.dataset.lifeStill='true';});
  
  await expect(page.locator('html')).toHaveAttribute('data-life-still', 'true');
  await page.screenshot({ path: `.qa/life-night-${width}.png` });
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
  await expect(page.locator('.life-header')).toBeVisible();
  await page.getByRole('button', { name: 'TECHNICAL PORTFOLIO' }).click();
  await expect(page.locator('.life-world')).toHaveCount(0);
  await expect(page.locator('#home')).toBeVisible();
  await expect(page.locator('.launch-sequence')).toHaveCount(0);
  expect(await page.evaluate(() => document.body.classList.contains('life-mode'))).toBe(false);
  expect(errors).toEqual([]);
 });
}

for(const width of [1440,390])test(`opening holds the sunset then brings the story in during the camera lift at ${width}`,async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.setViewportSize({width,height:844});
 await page.goto('/#life');await page.evaluate(()=>document.fonts.ready);
 const scene=page.locator('.life-scene'),intro=page.locator('.life-intro');
 await expect(scene).toHaveAttribute('data-foreground','ready');
 const initial=await intro.boundingBox(),sunY=Number(await scene.getAttribute('data-sun-y'));
 await page.evaluate(()=>scrollTo({top:innerHeight*.24,behavior:'instant'}));
 await expect.poll(()=>intro.evaluate(element=>Number(getComputedStyle(element).opacity))).toBeLessThan(.5);
 expect((await intro.boundingBox()).y).toBeLessThan(initial.y-150);
 await expect(scene).toHaveAttribute('data-camera','0.000');
 await expect(scene).toHaveAttribute('data-night','0.000');
 expect(Number(await scene.getAttribute('data-sun-y'))).toBeCloseTo(sunY,2);
 expect((await page.locator('#life-about h2').boundingBox()).y).toBeGreaterThan(844);
 await page.screenshot({path:`.qa/life-opening-hold-${width}.png`});
 await page.evaluate(()=>scrollTo({top:innerHeight*.65,behavior:'instant'}));
 await expect.poll(async()=>Number(await scene.getAttribute('data-camera'))).toBeGreaterThan(.2);
 await page.waitForTimeout(300);
 expect(Number(await scene.getAttribute('data-camera'))).toBeLessThan(.85);
 expect(await intro.evaluate(element=>Number(getComputedStyle(element).opacity))).toBe(0);
 await expect(page.locator('#life-about h2')).toBeInViewport();
 expect(await page.locator('#life-about .life-chapter-title').evaluate(element=>Number(getComputedStyle(element).opacity))).toBeGreaterThan(.5);
 await page.screenshot({path:`.qa/life-opening-lift-${width}.png`});
 await page.evaluate(()=>{
  const story=document.querySelector('#life-about');
  const contentTop=story.getBoundingClientRect().top+scrollY+parseFloat(getComputedStyle(story).paddingTop);
  scrollTo({top:contentTop-innerHeight*.45,behavior:'instant'});
 });
 await expect.poll(async()=>Number(await scene.getAttribute('data-camera'))).toBeGreaterThan(.99);
 await expect(page.locator('#life-about h2')).toBeInViewport();
 await page.screenshot({path:`.qa/life-opening-story-${width}.png`});
 await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
 await expect(scene).toHaveAttribute('data-camera','0.000');
 await expect.poll(()=>intro.evaluate(element=>Number(getComputedStyle(element).opacity))).toBe(1);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

for(const width of [1440,390])test(`Life entry zooms the existing Earth and restores scrolling at ${width}`, async ({ page }) => {
 await page.emulateMedia({ reducedMotion: 'no-preference' });
 await page.setViewportSize({width,height:844});
 const errors = [];
 page.on('pageerror', error => errors.push(error.message));
 page.on('console',message=>{if(message.type()==='error'&&/THREE|WebGL|shader/i.test(message.text()))errors.push(message.text());});
 await page.goto('/');
 await expect(page.locator('.launch-sequence')).toHaveAttribute('data-phase', 'ready');
 await expect(page.getByRole('button', { name: /Beyond the code/ })).toBeVisible();
 await page.locator('.earth-cinema-video').evaluate(video=>{window.__lifeEarth=video;});
 await page.evaluate(()=>{
  const flight=window.__lifeFlight={maxZoom:1,maxCloud:0,swapped:false,replacement:false};
  const sample=()=>{
   const launch=document.querySelector('.launch-sequence');if(!launch)return;
   const video=launch.querySelector('.earth-cinema-video');
   flight.swapped||=video!==window.__lifeEarth;
   flight.replacement||=!!launch.querySelector('.life-approach canvas,.life-approach-region');
   if(video)flight.maxZoom=Math.max(flight.maxZoom,new DOMMatrix(getComputedStyle(video).transform).a);
   flight.maxCloud=Math.max(flight.maxCloud,Number(launch.style.getPropertyValue('--life-cloud')));
   if(!flight.handoff&&Number(launch.style.getPropertyValue('--life-reveal'))>0){
    flight.handoff={
     earthOpacity:Number(getComputedStyle(launch.querySelector('.launch-earth')).opacity),
     hazeOpacity:Number(getComputedStyle(launch.querySelector('.life-approach-cloud-veil')).opacity),
     copyOpacity:Number(getComputedStyle(document.querySelector('.life-intro')).opacity),
    };
   }
   requestAnimationFrame(sample);
  };requestAnimationFrame(sample);
 });
 const input = page.locator('#launch-command');
 await input.fill('python atharva_life.py');
 await input.press('Enter');
 await expect(page.locator('.launch-sequence')).toHaveAttribute('data-phase','life-zoom');
 expect(await page.locator('.earth-cinema-video').evaluate(video=>video===window.__lifeEarth)).toBe(true);
 await expect(page.locator('.life-descent')).toHaveCount(0);
 await expect(page).toHaveURL(/#life$/,{timeout:20000});
 const flight=await page.evaluate(()=>window.__lifeFlight);
 expect(flight.maxZoom).toBeGreaterThan(1.4);expect(flight.maxCloud).toBeGreaterThan(.3);
 expect(flight.swapped).toBe(false);expect(flight.replacement).toBe(false);
 expect(flight.handoff.earthOpacity).toBeLessThan(.01);
 expect(flight.handoff.hazeOpacity).toBeGreaterThan(.99);
 expect(flight.handoff.copyOpacity).toBe(0);
 await expect(page.locator('.launch-sequence')).toHaveCount(0);
 await expect(page.locator('.life-scene')).toHaveAttribute('data-rendered', 'true');
 await expect(page.locator('.life-main')).toBeFocused();
 await page.screenshot({path:`.qa/life-earth-arrived-${width}.png`});
 expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');
 await page.getByRole('button',{name:'ABOUT',exact:true}).click();
 await expect.poll(async()=>Number(await page.locator('.life-scene').getAttribute('data-camera'))).toBeGreaterThan(.9);
 expect(errors).toEqual([]);
});

test('legacy Life arrival opens directly and keeps story navigation usable', async ({ page }) => {
 await page.goto('/#life/arrival');
 await expect(page.locator('.life-descent')).toHaveCount(0);
 await expect(page.getByRole('heading', { name: 'Atharva', exact: true })).toBeVisible();
 await page.getByRole('button', { name: 'CONTACT', exact: true }).click();
 await expect(page.locator('#life-contact')).toBeInViewport();
});

for(const action of ['Escape','reduced motion','Skip intro'])test(`Life zoom can be skipped with ${action}`,async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/');
 await expect(page.locator('.launch-sequence')).toHaveAttribute('data-phase','ready');
 await page.getByRole('button',{name:/Beyond the code/}).click();
 await expect(page.locator('.launch-sequence')).toHaveAttribute('data-phase','life-zoom');
 await expect(page.getByRole('button',{name:'Skip intro'})).toBeFocused();
 if(action==='Escape')await page.keyboard.press('Escape');
 else if(action==='Skip intro')await page.getByRole('button',{name:'Skip intro'}).click();
 else await page.emulateMedia({reducedMotion:'reduce'});
 await expect(page).toHaveURL(/#life$/);await expect(page.locator('.launch-sequence')).toHaveCount(0);
 await expect(page.locator('.life-main')).toBeFocused();
 expect(await page.evaluate(()=>document.body.style.overflow)).not.toBe('hidden');
});

test('ambient scenery animates, pauses and respects live reduced motion', async ({ page }) => {
 await page.emulateMedia({ reducedMotion: 'no-preference' });
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('console',message=>{if(message.type()==='error'&&/THREE|WebGL|shader/i.test(message.text()))errors.push(message.text());});
 await page.goto('/#life');
 const scene=page.locator('.life-scene'),canvas=scene.locator('canvas');
 await expect(scene).toHaveAttribute('data-foreground','ready');
 const sunset=await canvas.screenshot();
 await expect.poll(async()=>!sunset.equals(await canvas.screenshot())).toBe(true);
 await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
 await expect(scene).toHaveAttribute('data-night','1.000');
 await expect(scene).toHaveAttribute('data-camera','0.000');
 await page.evaluate(()=>{document.documentElement.dataset.lifeStill='true';});
 let previous;
 await expect.poll(async()=>{
  const current=await canvas.screenshot(),stable=previous?.equals(current)||false;
  previous=current;return stable;
 },{timeout:10000,intervals:[250,500]}).toBe(true);
 await page.waitForTimeout(350);
 expect(previous.equals(await canvas.screenshot())).toBe(true);
 await page.evaluate(()=>{delete document.documentElement.dataset.lifeStill;});
 await expect.poll(async()=>!previous.equals(await canvas.screenshot())).toBe(true);
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.waitForTimeout(350);
 const frozen=await canvas.screenshot();
 await page.waitForTimeout(350);
 expect(frozen.equals(await canvas.screenshot())).toBe(true);
 expect(errors).toEqual([]);
});

for(const width of [1440,390])test(`occasional sky meteors pause and respect reduced motion at ${width}`,async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.setViewportSize({width,height:844});
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('console',message=>{if(message.type()==='error'&&/THREE|WebGL|shader/i.test(message.text()))errors.push(message.text());});
 await page.goto('/#life');
 const scene=page.locator('.life-scene'),canvas=scene.locator('canvas');
 await expect(scene).toHaveAttribute('data-foreground','ready');
 await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
 await expect(scene).toHaveAttribute('data-camera','0.000');
 await expect(scene).toHaveAttribute('data-meteor','visible',{timeout:15000});
 await page.waitForTimeout(160);
 await page.evaluate(()=>{document.documentElement.dataset.lifeStill='true';});
 // Clicking the footer moves the mouse; allow the camera's small pointer
 // parallax to settle independently of the now-frozen ambient clock.
 let paused;
 await expect.poll(async()=>{
  const current=await canvas.screenshot(),stable=paused?.equals(current)||false;
  paused=current;return stable;
 },{timeout:10000,intervals:[250,500]}).toBe(true);
 await page.waitForTimeout(200);
 expect(paused.equals(await canvas.screenshot())).toBe(true);
 await page.screenshot({path:`.qa/life-meteor-${width}.png`});
 await page.evaluate(()=>{delete document.documentElement.dataset.lifeStill;});
 await expect(scene).toHaveAttribute('data-meteor','quiet',{timeout:2500});
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect(scene).toHaveAttribute('data-meteor','quiet');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(errors).toEqual([]);
});
