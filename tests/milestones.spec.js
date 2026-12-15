import {test,expect} from '@playwright/test';
test.beforeEach(async({page})=>{await page.addInitScript(()=>sessionStorage.setItem('atharva-universe-entered','1'));});

for(const width of [1440,768,390,320]){
 test(`headline milestones and the local nebula remain readable at ${width}`,async({page})=>{
  await page.setViewportSize({width,height:900});await page.goto('/#achievements');await page.evaluate(()=>document.fonts.ready);
  const section=page.locator('#achievements'),featured=section.locator('.achievement-featured');
  await expect(featured).toHaveCount(3);await expect(section.locator('.achievement-card')).toHaveCount(4);
  await expect(featured.locator('h3')).toHaveText(['Smart India Hackathon Winner 2023','Smiths Detection Hackathon Winner','Endava InSync 2026 — Top 10']);
  await expect(featured.nth(2)).toContainText('Led a team');await expect(featured.nth(2).locator('.milestone-distinction')).toHaveText('Top 10 · Team lead');
  await expect(section.locator('.achievement-secondary h3')).toHaveText('Project to Product Winner');
  const art=page.locator('.universe-background .nebula-backdrop img');await art.evaluate(image=>image.decode());
  expect(await art.evaluate(image=>new URL(image.currentSrc).pathname)).toBe(width<=640?'/images/space/nebula-mobile-1280.webp':'/images/space/nebula-2560.webp');
  const artSize=await art.evaluate(async image=>(await fetch(image.currentSrc)).headers.get('content-length'));
  expect(Number(artSize)).toBeLessThan(500000);
  for(const card of await section.locator('.achievement-card').all()){
   await card.scrollIntoViewIfNeeded();
   const bounds=await card.boundingBox();expect(bounds.x).toBeGreaterThanOrEqual(0);expect(bounds.x+bounds.width).toBeLessThanOrEqual(width+1);
   for(const item of await card.locator('h3,p,.achievement-meta').all()){
    const rect=await item.boundingBox();expect(rect.x).toBeGreaterThanOrEqual(bounds.x);expect(rect.x+rect.width).toBeLessThanOrEqual(bounds.x+bounds.width+1);
   }
  }
  if(width>1000){
   const top=await featured.evaluateAll(cards=>cards.map(card=>card.getBoundingClientRect().top));expect(Math.max(...top)-Math.min(...top)).toBeLessThan(1);
   const support=await section.locator('.achievement-secondary').boundingBox(),grid=await section.locator('.achievement-grid').boundingBox();
   expect(Math.abs(support.width-grid.width)).toBeLessThan(1);expect(support.height).toBeLessThan(300);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await section.screenshot({path:`.qa/milestones-final-${width}.png`,style:'.site-header,.back-top,.skip-link{visibility:hidden!important}'});
 });
}

test('career constellation follows real markers and existing scroll progress',async({page})=>{
 await page.goto('/#experience');
 const route=page.locator('.career-constellation');await expect(route.locator('circle')).toHaveCount(5);
 await expect(route.locator('.career-route-base')).toHaveAttribute('d',/^M.+L/);
 const path=await route.locator('.career-route-base').getAttribute('d');
 await page.setViewportSize({width:390,height:844});await expect.poll(()=>route.locator('.career-route-base').getAttribute('d')).not.toBe(path);
 await page.locator('.timeline-item').last().scrollIntoViewIfNeeded();
 await expect.poll(()=>route.locator('.career-route-progress').evaluate(node=>parseFloat(getComputedStyle(node).strokeDashoffset))).toBeLessThan(.15);
 await expect(page.locator('.timeline-marker')).toHaveCount(6);
});
