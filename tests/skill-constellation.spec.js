import {test,expect} from '@playwright/test';
test.use({reducedMotion:'no-preference'});
test.beforeEach(async({page})=>{await page.addInitScript(()=>sessionStorage.setItem('atharva-universe-entered','1'));});

test('hover previews, clicks pin relationships, and skills open real project details',async({page})=>{
 await page.setViewportSize({width:1440,height:1000});await page.goto('/#skills');
 const graph=page.locator('.constellation-map'),panel=page.getByRole('complementary',{name:'Skill details'});
 await expect(graph.getByRole('button')).toHaveCount(12);
 await page.getByRole('button',{name:'Pause constellation motion'}).click();
 const llms=graph.getByRole('button',{name:'Explore LLMs',exact:true});
 await llms.hover();await expect(panel.locator('h3')).toHaveText('LLMs');
 await expect(graph.getByRole('button',{name:'Explore RAG',exact:true})).toHaveAttribute('data-related','true');
 await llms.click();await page.locator('#skills h2').hover();
 await expect(panel.locator('h3')).toHaveText('LLMs');await expect(llms).toHaveAttribute('aria-pressed','true');
 await graph.getByRole('button',{name:'Explore Python',exact:true}).click();
 await expect(panel.locator('h3')).toHaveText('Python');
 const opener=panel.getByRole('button',{name:/Weapon Recognition System/});
 await opener.click();await expect(page.getByRole('dialog')).toBeVisible();
 await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);await expect(opener).toBeFocused();
 await expect(page.getByRole('searchbox',{name:'Find a skill'})).toHaveCount(0);
 await page.getByRole('combobox',{name:'Technical skill group'}).selectOption('AI/ML');
 await graph.getByRole('button',{name:'Explore PyTorch',exact:true}).click();
 await expect(panel.locator('h3')).toHaveText('PyTorch');
 await expect(graph.getByRole('button',{name:'Explore PyTorch',exact:true})).toBeVisible();
 await page.getByRole('combobox',{name:'Technical skill group'}).selectOption('Languages');
 await graph.getByRole('button',{name:'Explore C++',exact:true}).click();
 await expect(panel.locator('h3')).toHaveText('C++');
 await expect(panel.locator('.skill-evidence')).toHaveCount(0);
 await expect(page.locator('#projects')).not.toHaveClass(/has-skill-highlight/);
});

test('motion pauses, resumes, and stops off screen without breaking selection',async({page})=>{
 await page.goto('/#skills');const graph=page.locator('.constellation-map'),canvas=graph.locator('canvas');
 await expect(graph).toHaveAttribute('data-animate','true');
 const before=Number(await canvas.getAttribute('data-time'));
 await expect.poll(async()=>Number(await canvas.getAttribute('data-time'))).toBeGreaterThan(before+.15);
 await page.getByRole('button',{name:'Pause constellation motion'}).click();
 await expect(graph).toHaveAttribute('data-animate','false');
 const paused=await canvas.getAttribute('data-time');await page.waitForTimeout(180);expect(await canvas.getAttribute('data-time')).toBe(paused);
 await graph.getByRole('button',{name:'Explore RAG',exact:true}).click();
 await expect(canvas).toHaveAttribute('data-active','RAG');
 await page.getByRole('button',{name:'Resume constellation motion'}).click();await expect(graph).toHaveAttribute('data-animate','true');
 await page.locator('#contact').evaluate(n=>n.scrollIntoView({behavior:'instant'}));await expect(graph).toHaveAttribute('data-animate','false');
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.locator('#skills').evaluate(n=>n.scrollIntoView({behavior:'instant'}));await expect(graph).toHaveAttribute('data-animate','false');
 await graph.getByRole('button',{name:'Explore LLMs',exact:true}).focus();
 await page.keyboard.press('ArrowRight');
 const focused=await page.evaluate(()=>document.activeElement.getAttribute('aria-label'));
 expect(focused).not.toBe('Explore LLMs');expect(focused).toContain('Explore');
 await page.keyboard.press('Enter');
 await expect(page.locator('.skill-insight h3')).toHaveText(focused.replace('Explore ',''));
});

for(const width of [1440,768,390,320]){
 test(`constellation remains readable and touch friendly at ${width}`,async({page})=>{
  await page.setViewportSize({width,height:900});await page.goto('/#skills');
  const graph=page.locator('.constellation-map');
  await page.getByRole('button',{name:'Pause constellation motion'}).click();
  await expect(graph.getByRole('button')).toHaveCount(width<=650?9:12);
  for(const category of ['Soft skills','Tools & platforms','Technical']){
   await page.getByRole('group',{name:'Skill categories',exact:true}).getByRole('button',{name:category,exact:true}).click();
   await expect(graph.locator('canvas')).toHaveAttribute('data-active',/./);
   const invalid=await graph.getByRole('button').evaluateAll(nodes=>nodes.filter(n=>{let r=n.getBoundingClientRect();return r.left<0||r.right>innerWidth+1||r.width<44||r.height<44||n.scrollWidth>n.clientWidth+1;}).map(n=>n.textContent));
   expect(invalid).toEqual([]);
  }
  await page.getByRole('combobox',{name:'Technical skill group'}).selectOption('AI/ML');
  await expect(graph.getByRole('button')).toHaveCount(14);
  await page.getByRole('button',{name:'Explore RAG',exact:true}).click();await expect(page.locator('.skill-insight h3')).toHaveText('RAG');
  const invalidLabels=await graph.locator('.constellation-node-label').evaluateAll(nodes=>nodes.filter(n=>n.scrollWidth>n.clientWidth+1).map(n=>n.textContent));expect(invalidLabels).toEqual([]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.locator('#skills').screenshot({path:`.qa/skill-constellation-final-${width}.png`});
 });
}
