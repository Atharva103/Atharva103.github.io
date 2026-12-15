import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('atharva-universe-entered', '1'));
});

for (const width of [1440, 900, 390, 320]) {
  test(`mission archive balances cards and preserves content at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/#projects');
    const archive = page.locator('#projects');
    await expect(archive).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(archive.getByRole('heading', { name: 'Projects' })).toBeVisible();
    const feature = archive.locator('.mission-card').first();
    await expect(feature.locator('h3')).toHaveText('Natural Language Translation Engine');
    await expect(archive.locator('.mission-card')).toHaveCount(3);
    const assertGrid = async () => {
      const geometry = await archive.locator('.mission-grid').evaluate(grid => {
        const bounds = grid.getBoundingClientRect();
        return { width: bounds.width, left: bounds.left, right: bounds.right,
          cards: [...grid.children].map(card => {
            const r = card.getBoundingClientRect();
            return { left:r.left, right:r.right, top:r.top, width:r.width, height:r.height };
          }) };
      });
      for (const card of geometry.cards) {
        expect(card.left).toBeGreaterThanOrEqual(geometry.left - 1);
        expect(card.right).toBeLessThanOrEqual(geometry.right + 1);
        if (width <= 700) expect(Math.abs(card.width - geometry.width)).toBeLessThan(1);
        else expect(card.width).toBeGreaterThan(geometry.width / (width > 1050 ? 3 : 2) - 25);
        const sameRow = geometry.cards.filter(other => Math.abs(other.top - card.top) < 1);
        for (const other of sameRow) expect(Math.abs(card.height - other.height)).toBeLessThan(1);
      }
    };
    await assertGrid();
    await archive.getByRole('button', { name:'Academic', exact:true }).click();
    await expect(archive.locator('.mission-card')).toHaveCount(3);
    await assertGrid();
    await archive.getByRole('button', { name:'All', exact:true }).click();
    await archive.getByRole('button', { name:'View more (9)' }).click();
    await expect(archive.locator('.mission-card')).toHaveCount(12);
    await assertGrid();
    for (const card of await archive.locator('.mission-card').all()) {
      await expect(card.locator('.mission-description')).not.toBeEmpty();
      expect(await card.locator('.tag-row span').count()).toBeGreaterThan(0);
    }
    // No placeholder GitHub/demo URLs are substituted for missing project destinations.
    await expect(archive.locator('a[href="https://www.github.com/"]')).toHaveCount(0);
    await feature.locator('.mission-open').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toContainText('Indian Railways');
    await page.keyboard.press('Escape');
    await expect(feature.locator('.mission-open')).toBeFocused();
    await archive.getByRole('button', { name:'View less' }).click();
    await archive.evaluate(section => window.scrollTo(0, section.offsetTop - 70));
    await feature.locator('img').evaluate(image => image.decode());
    await page.screenshot({ path:`.qa/mission-archive-${width}.png` });
  });
}

test('mobile scrolling reveals each selected project with normal motion', async ({ page }) => {
  await page.setViewportSize({ width:390, height:844 });
  await page.emulateMedia({ reducedMotion:'no-preference' });
  await page.goto('/#projects');
  const archive = page.locator('#projects');
  await expect(archive.getByRole('heading', {name:'Projects', exact:true})).toHaveCSS('opacity', '1');
  for (const card of await archive.locator('.mission-card').all()) {
    await card.scrollIntoViewIfNeeded();
    await expect(card).not.toHaveClass(/is-pending/);
    await expect(card).toHaveCSS('opacity','1');
    await card.locator('img').evaluate(image => image.decode());
  }
  await archive.evaluate(section => window.scrollTo({top:section.offsetTop-60,behavior:'instant'}));
  await page.screenshot({path:'.qa/minimal-projects-mobile-motion.png'});
});
