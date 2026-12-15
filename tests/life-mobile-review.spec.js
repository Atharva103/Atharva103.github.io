import {test,expect} from '@playwright/test';
test.use({isMobile:true,hasTouch:true});

for(const viewport of [{width:320,height:568},{width:390,height:844},{width:430,height:932},{width:667,height:375},{width:844,height:390}]){
 test(`balanced mobile story and usable quiet view at ${viewport.width}x${viewport.height}`,async({page})=>{
  await page.setViewportSize(viewport);
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error'&&/THREE|WebGL|shader/i.test(message.text()))errors.push(message.text());});
  await page.goto('/#life');await page.evaluate(()=>document.fonts.ready);
  await expect(page.locator('.life-scene')).toHaveAttribute('data-foreground','ready');
  const intro=await page.locator('.life-intro').boundingBox();
  expect(intro.x).toBeGreaterThanOrEqual(0);expect(intro.x+intro.width).toBeLessThanOrEqual(viewport.width+1);
  for(const selector of ['.life-story','.life-curiosity','.life-moments','.life-open-sky','.life-closing']){
   await page.locator(selector).scrollIntoViewIfNeeded();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
  const thought=await page.locator('.life-last-thought').boundingBox(),contact=await page.locator('#life-contact h2').boundingBox();
  expect(thought.y+thought.height).toBeLessThan(contact.y);
  await expect(page.locator('.life-footer small')).toBeInViewport();
  await expect(page.locator('.life-footer')).toContainText('2027');
  await expect(page.getByRole('button',{name:'PAUSE WIND'})).toHaveCount(0);
  const stay=page.getByRole('button',{name:/STAY A WHILE/});await stay.click();
  await expect(page.locator('.life-world')).toHaveAttribute('data-resting','true');
  await page.getByRole('button',{name:'Return to page'}).click({position:{x:10,y:10}});
  await expect(stay).toBeFocused();
  await expect(page.locator('.life-world')).not.toHaveAttribute('data-resting','true');
  expect(errors).toEqual([]);
 });
}
