import {test,expect} from '@playwright/test';

for(const width of [1440,390,320]){
 test(`anonymous thought is private by field, bounded, and usable at ${width}`,async({browser})=>{
  const context=await browser.newContext({viewport:{width,height:width===320?568:844},isMobile:width<700,hasTouch:width<700,reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  let requests=0,payload,reply=true,lookups=0;
  await page.route('https://free.freeipapi.com/**',async route=>{
   lookups++;
   await route.fulfill({status:lookups===1?200:429,contentType:'application/json',body:JSON.stringify({ipAddress:'203.0.113.42',cityName:'Pune',regionName:'Maharashtra',countryName:'India',latitude:18.52,longitude:73.85,zipCode:'411001'})});
  });
  await page.route('https://formsubmit.co/**',async route=>{
   requests++;payload=route.request().postDataJSON();
   await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({success:reply?'true':'false',message:reply?'Accepted':'Confirm your email address before receiving submissions.'})});
  });
  await page.goto('/#life');await page.locator('.life-scene[data-foreground="ready"]').waitFor();
  const opener=page.locator('.life-contact').getByRole('button',{name:'ANONYMOUS NOTE'});
  await opener.click();
  const dialog=page.getByRole('dialog'),field=dialog.getByLabel('Write your thoughts…');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('input:visible')).toHaveCount(0);
  await expect(dialog.locator('textarea')).toHaveCount(1);
  await expect(dialog.locator('#anonymous-privacy')).toContainText('Sending includes your approximate city/region');
  expect(lookups).toBe(0);
  const send=dialog.getByRole('button',{name:'Send thought'});
  await expect(send).toBeDisabled();
  await field.fill('   ');await expect(send).toBeDisabled();
  await field.fill(Array(201).fill('thought').join(' '));
  await expect(send).toBeDisabled();await expect(field).toHaveAttribute('aria-invalid','true');
  await dialog.locator('form').evaluate(e=>e.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));
  expect(requests).toBe(0);
  expect(lookups).toBe(0);
  await field.fill('The sky makes ordinary days feel a little larger.');
  reply=false;await send.click();
  await expect(dialog.getByRole('status')).toContainText('Could not confirm delivery');
  await expect(dialog.getByRole('status')).toContainText('Confirm your email address before receiving submissions.');
  expect(payload.approximate_origin).toBe('Pune, Maharashtra, India (IP-based estimate; may be inaccurate)');
  await expect(field).toHaveValue('The sky makes ordinary days feel a little larger.');
  reply=true;await send.click();
  await expect(dialog.getByRole('status')).toContainText('Your thought has been submitted');
  await expect(field).toHaveValue('');
  expect(Object.keys(payload).sort()).toEqual(['_captcha','_honey','_subject','_template','_url','message','approximate_origin'].sort());
  expect(payload.approximate_origin).toContain('Unavailable');
  expect(JSON.stringify(payload)).not.toContain('203.0.113.42');
  expect(payload).not.toHaveProperty('latitude');expect(payload).not.toHaveProperty('longitude');expect(payload).not.toHaveProperty('zipCode');
  expect(payload).not.toHaveProperty('email');expect(payload).not.toHaveProperty('name');expect(payload).not.toHaveProperty('_replyto');
  expect(await dialog.evaluate(e=>e.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:`.qa/anonymous-thought-${width}.png`});
  await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);await expect(opener).toBeFocused();
  if(width<700){
   await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
   const footerOpen=page.locator('.life-footer-social').getByRole('button',{name:'ANONYMOUS NOTE'});
   await expect(footerOpen).toBeInViewport();
   const linkBounds=await page.locator('.life-footer-social').evaluate(e=>[...e.children].map(n=>n.getBoundingClientRect().toJSON()));
   expect(Math.max(...linkBounds.map(r=>r.top))-Math.min(...linkBounds.map(r=>r.top))).toBeLessThan(1);
   expect(linkBounds.at(-1).right).toBeLessThanOrEqual(width);
   await page.screenshot({path:`.qa/anonymous-note-footer-${width}.png`});
   await footerOpen.click();await expect(dialog).toBeVisible();
   await dialog.getByRole('button',{name:'Back to the view'}).click();await expect(dialog).toHaveCount(0);
  }
  expect(errors).toEqual([]);await context.close();
 });
}
