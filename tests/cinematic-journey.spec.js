import {test,expect} from '@playwright/test';
test.use({reducedMotion:'no-preference'});
for(const [width,height] of [[1440,900],[390,844]]){
 test(`one continuous interstellar journey settles into the portfolio at ${width}`,async({page})=>{
  await page.setViewportSize({width,height});const errors=[];page.on('pageerror',error=>errors.push(error.message));await page.goto('/');
  const launch=page.locator('.launch-sequence'),stars=page.locator('.living-starfield');
  await expect(launch).toHaveAttribute('data-phase','ready');await expect(page.locator('.launch-earth')).toHaveCount(1);await expect(page.locator('.solar-passage')).toHaveCount(0);
  await expect(page.locator('.departure-flight')).toHaveCount(0);await expect(page.locator('.interstellar-passage')).toHaveCount(0);
  await page.evaluate(()=>{
   window.__sharedStars=document.querySelector('.living-starfield');window.__countdown=[];
   window.__flightFrames=[];
   const sample=()=>{
    const flight=document.querySelector('.launch-sequence'),sun=document.querySelector('.solar-passage'),earth=document.querySelector('.launch-horizon'),departure=document.querySelector('.departure-flight');
    if(flight&&sun&&earth){const style=getComputedStyle(earth);window.__flightFrames.push({time:performance.now(),phase:flight.dataset.phase,sceneOpacity:Number(getComputedStyle(flight).opacity),heroOpacity:Number(getComputedStyle(document.querySelector('.hero')).opacity),earthOpacity:Number(style.opacity),earthSlide:new DOMMatrixReadOnly(style.transform).m41,cameraRendered:departure?.dataset.rendered==='true',cameraYaw:Number(departure?.dataset.yaw||0),cameraForward:Number(departure?.dataset.forward||0),cameraVisibility:Number(departure?.dataset.visibility||0),coral:Number(sun.dataset.coral||0),routeSeconds:Number(document.querySelector('.interstellar-passage')?.dataset.seconds||0),nebula:Number(document.querySelector('.interstellar-passage')?.dataset.nebula||0),sunOpacity:Number(sun.dataset.opacity||0),sunRight:Number(sun.dataset.x)*innerWidth+Number(sun.dataset.radius)});}
    if(flight)requestAnimationFrame(sample);
   };requestAnimationFrame(sample);
   new MutationObserver(()=>{const value=document.querySelector('.launch-countdown span')?.textContent;if(value&&window.__countdown.at(-1)!==value)window.__countdown.push(value);}).observe(document.querySelector('.launch-stage'),{subtree:true,childList:true,characterData:true});
  });
  const initialTime=Number(await stars.getAttribute('data-time'));
  await page.getByRole('button',{name:'Launch it for yourself'}).click();await expect(launch).toHaveAttribute('data-phase','running');
  await page.screenshot({path:`.qa/interstellar-${width}-countdown.png`});
  await expect(launch).toHaveAttribute('data-phase','warp');await expect(page.locator('.solar-passage')).toBeVisible();await expect(page.locator('.solar-passage')).toHaveAttribute('data-warmth','0.000');expect(Number(await page.locator('.solar-passage').getAttribute('data-opacity'))).toBe(0);expect(Number(await page.locator('.solar-passage').getAttribute('data-radius'))).toBeLessThan(Math.min(width,height)*.01);
  await expect.poll(async()=>Number(await stars.getAttribute('data-velocity'))).toBeGreaterThan(.09);
  await expect(page.getByRole('button',{name:'Skip intro'})).toBeVisible();await page.screenshot({path:`.qa/interstellar-${width}-flight.png`});
  await expect(launch).toHaveAttribute('data-phase','transit');
  await expect(launch).toHaveAttribute('data-phase','cruise');await expect(page.locator('.interstellar-passage')).toBeVisible();await expect.poll(async()=>Number(await stars.getAttribute('data-velocity'))).toBeGreaterThan(2);await expect.poll(async()=>Number(await page.locator('.interstellar-passage').getAttribute('data-nebula'))).toBeGreaterThan(.5);await expect(page.locator('.journey-destination')).toContainText("Atharva's Universe");
  await expect(launch).toHaveAttribute('data-phase','reveal');await expect(page.locator('.hero-portrait')).toHaveCSS('transform','none');
  await expect(launch).toHaveCount(0,{timeout:5000});await expect(page.locator('.solar-passage')).toHaveCount(0);await expect(page.locator('.interstellar-passage')).toHaveCount(0);await expect(page.locator('main')).not.toHaveAttribute('inert');await expect(page.getByRole('link',{name:'Explore my work'})).toBeFocused();
  expect(await page.evaluate(()=>document.querySelector('.living-starfield')===window.__sharedStars)).toBe(true);
  expect(Number(await stars.getAttribute('data-time'))).toBeGreaterThan(initialTime+3);
  await expect.poll(async()=>Number(await stars.getAttribute('data-velocity'))).toBeLessThan(.08);
  await expect(stars).toHaveAttribute('data-running','true');
  await expect(page.locator('.hero-portrait')).toHaveCSS('background-image',/imgn\.jpg/);
  expect(await page.evaluate(()=>window.__countdown)).toEqual(expect.arrayContaining(['03','02','01','00']));
  const frames=await page.evaluate(()=>window.__flightFrames);
  expect(frames.some(f=>f.cameraRendered&&f.cameraYaw>.3&&f.cameraForward>0&&f.cameraVisibility>.1&&f.sunOpacity===0)).toBe(true);
  expect(frames.some(f=>f.cameraRendered&&f.cameraVisibility===0&&f.sunOpacity===0)).toBe(true);
  expect(frames.every(f=>Math.abs(f.earthSlide)<.5)).toBe(true);
  expect(frames.filter(f=>f.phase==='reveal'&&Math.abs(f.sceneOpacity+f.heroOpacity-1)>.025)).toEqual([]);expect(frames.every(f=>f.coral===0)).toBe(true);
  expect(frames.filter(f=>f.phase==='cruise'&&f.routeSeconds<2.5&&f.nebula>.001)).toEqual([]);expect(frames.some(f=>f.phase==='reveal'&&f.nebula>.95)).toBe(true);
  expect(frames.some(f=>f.phase==='warp'&&f.sunOpacity>.9)).toBe(true);
  expect(frames.filter(f=>f.sunOpacity>.005&&(f.earthOpacity>.005||f.cameraVisibility>.005))).toEqual([]);
  expect(frames.some(f=>f.phase==='cruise'&&f.sunOpacity>.1&&f.sunRight<0)).toBe(true);
  const duration=frames.at(-1).time-frames[0].time;expect(duration).toBeGreaterThan(7200);expect(duration).toBeLessThan(8500);
  await page.screenshot({path:`.qa/interstellar-${width}-arrived.png`});expect(errors).toEqual([]);
 });
}

test('Skip Intro and live motion changes can end the interstellar flight',async({page})=>{
 await page.goto('/');await expect(page.locator('.launch-sequence')).toHaveAttribute('data-phase','ready');await page.getByRole('button',{name:'Launch it for yourself'}).click();
 await expect(page.locator('.launch-sequence')).toHaveAttribute('data-phase','warp');await page.getByRole('button',{name:'Skip intro'}).click();await expect(page.locator('.launch-sequence')).toHaveCount(0);
 await page.getByRole('button',{name:'Back to space'}).click();await expect(page.locator('.launch-sequence')).toHaveAttribute('data-phase','ready');await page.getByRole('button',{name:'Launch it for yourself'}).click();
 await expect(page.locator('.launch-sequence')).toHaveAttribute('data-phase','cruise',{timeout:7500});await expect(page.locator('.interstellar-passage')).toBeVisible();await page.emulateMedia({reducedMotion:'reduce'});await expect(page.locator('.launch-sequence')).toHaveCount(0);await expect(page.locator('main')).not.toHaveAttribute('inert');
 await expect(page.locator('.interstellar-passage')).toHaveCount(0);await expect(page.locator('.living-starfield')).toHaveAttribute('data-running','false');
});
