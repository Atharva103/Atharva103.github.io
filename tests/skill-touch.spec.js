import {test,expect} from '@playwright/test';
test('touch selection and a vertical swipe work without capturing the page',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
 await context.addInitScript(()=>sessionStorage.setItem('atharva-universe-entered','1'));
 const page=await context.newPage();
 await page.goto(process.env.PLAYWRIGHT_BASE_URL+'/#skills');
 await expect(page.locator('.constellation-map')).toHaveAttribute('data-animate','true');
 const node=page.getByRole('button',{name:'Explore Python',exact:true});await node.tap();
 await expect(node.locator('.skill-star img')).toHaveAttribute('src','/icons/tech/python.svg');
 expect(await node.locator('.skill-star').evaluate(n=>parseFloat(getComputedStyle(n).width))).toBeGreaterThanOrEqual(28);
 await expect(node).toHaveAttribute('aria-pressed','true');await expect(page.locator('.skill-insight h3')).toHaveText('Python');
 await expect(page.locator('.constellation-map')).toHaveCSS('touch-action','pan-y');
 await expect(page.getByRole('searchbox',{name:'Find a skill'})).toHaveCount(0);
 await page.getByRole('combobox',{name:'Technical skill group'}).selectOption('AI/ML');
 await page.getByRole('button',{name:'Explore MCP',exact:true}).tap();
 await expect(page.locator('.skill-insight h3')).toHaveText('MCP');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await context.close();
});
