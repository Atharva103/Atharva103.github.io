import { test, expect } from '@playwright/test';
import { readdirSync } from 'node:fs';

// General content checks enter directly; the dedicated launch tests cover first visits.
test.beforeEach(async ({ page }, testInfo) => {
  if (testInfo.title !== 'launch intro can be skipped and respects reduced motion') {
    await page.addInitScript(() => sessionStorage.setItem('atharva-universe-entered', '1'));
  }
});

const sections = ['home', 'about', 'experience', 'skills', 'projects', 'achievements', 'certifications', 'contact'];
const sizes = [[1440,900], [1366,768], [1280,600], [1920,1080], [1024,768], [768,1024], [430,932], [390,844], [375,667], [320,740], [844,390]];

for (const [width, height] of sizes) {
  test(`layout and images at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('.hero-greeting')).toBeVisible();
    const hero = await page.evaluate(() => {
      const rect = (s) => document.querySelector(s).getBoundingClientRect().toJSON();
      return { header: rect('.site-header'), greeting: rect('.hero-greeting'), copy: rect('.hero-copy'), portrait: rect('.hero-portrait'), hero: rect('.hero'), gridPadding: parseFloat(getComputedStyle(document.querySelector('.hero-grid')).paddingTop), font: document.fonts.check('32px "Transformers Movie"') };
    });
    expect(hero.font).toBe(true);
    expect(hero.greeting.top).toBeGreaterThanOrEqual(hero.header.bottom + 12);
    await expect(page.locator('.nav-links a[href="#home"]')).toHaveAttribute('aria-current', 'location');
    if (width <= 600) {
      expect(hero.gridPadding).toBe(0);
      expect(hero.portrait.top).toBeCloseTo(hero.hero.top, 0);
      expect(hero.portrait.height).toBeCloseTo(hero.hero.height, 0);
    } else {
      expect(hero.gridPadding).toBeCloseTo(Math.min(40, Math.max(24, height * .02 + 14)), 1);
    }
    await expect(page.locator('.hero h1 > .is-active')).toHaveText('AI/ML Engineer');
    expect(await page.locator('.hero h1').evaluate((node) => getComputedStyle(node).fontFamily)).toContain('Manrope');
    await expect(page.locator('.hero-actions a')).toHaveCount(2);
    await expect(page.locator('.hero-actions').getByRole('link', {name:'Explore my work'})).toHaveAttribute('href', '#projects');
    await expect(page.locator('.hero-actions').getByRole('link', {name:"Let's connect"})).toHaveAttribute('href', '#contact');
    for (const role of await page.locator('.hero h1 > span').all()) {
      const fits = await role.evaluate((node) => node.scrollWidth <= node.clientWidth + 1);
      expect(fits, `${await role.textContent()} fits the hero headline`).toBe(true);
    }
    if (height >= 600) {
      expect(hero.copy.bottom).toBeLessThanOrEqual(height - 12);
      expect(hero.hero.height).toBeLessThanOrEqual(height + 1);
    }
    await page.screenshot({ path: `.qa/${width}-hero.png` });
    for (const id of sections) {
      const section = page.locator(`#${id}`);
      await section.scrollIntoViewIfNeeded();
      for (const img of await section.locator('img:visible').all()) {
        await img.scrollIntoViewIfNeeded();
        await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
      }
      const overflow = await section.evaluate((el) => [...el.querySelectorAll('h1,h2,h3,p,blockquote,button,img,input,textarea')].filter((node) => !node.closest('.constellation-filters')).filter((node) => {
        const r = node.getBoundingClientRect();
        return r.width && (r.left < -1 || r.right > window.innerWidth + 1 || node.scrollWidth > node.clientWidth + 2);
      }).map((node) => `${node.tagName}.${node.className}: ${node.textContent?.slice(0,60)}`));
      expect(overflow).toEqual([]);
      if (id === 'skills') {
        const filterBounds = await section.locator('.constellation-toolbar').boundingBox();
        expect(filterBounds.x).toBeGreaterThanOrEqual(0);
        expect(filterBounds.x + filterBounds.width).toBeLessThanOrEqual(width + 1);
      }
      if (width === 1440 || width === 390) await section.screenshot({
        path: `.qa/${width}-${id}.png`,
        style: id === 'home' ? '' : '.site-header, .skip-link, .back-top { visibility: hidden !important; }',
      });
    }
    for (const [selector, ratio] of [
      ['.project-image', width <= 900 ? 16 / 10 : null],
      ['.achievement-image', 5 / 3],
      ['.certificate-grid-featured > .certificate-card:nth-child(-n + 4) .certificate-image', 4 / 5],
      ['.certificate-grid-featured > .certificate-card:nth-child(n + 5) .certificate-image', 1],
    ]) {
      const frames = await page.locator(selector).evaluateAll((nodes) => nodes.map((node) => {
        const frame = node.getBoundingClientRect();
        const image = node.querySelector('img').getBoundingClientRect();
        return { width: frame.width, height: frame.height, imageFits: image.left >= frame.left - 1 && image.right <= frame.right + 1 && image.top >= frame.top - 1 && image.bottom <= frame.bottom + 1 };
      }));
      for (const frame of frames) {
        if (ratio) expect(Math.abs(frame.height - frame.width / ratio), `${selector} maintains a consistent preview frame`).toBeLessThan(1);
        if (selector !== '.project-image') expect(frame.imageFits, `${selector} image stays inside its preview`).toBe(true);
      }
    }
    const projectGallery = page.locator('#projects');
    await projectGallery.getByRole('button', { name: 'View more (9)' }).click();
    await expect(projectGallery.locator('.project-card')).toHaveCount(12);
    const tagInsets = await projectGallery.locator('.project-card').evaluateAll((cards) => cards.map((card) => {
      const button = card.querySelector(':scope > button').getBoundingClientRect();
      const chips = [...card.querySelectorAll('.tag-row span')].map((chip) => chip.getBoundingClientRect());
      return { left: Math.min(...chips.map((chip) => chip.left)) - button.left, right: button.right - Math.max(...chips.map((chip) => chip.right)), bottom: button.bottom - Math.max(...chips.map((chip) => chip.bottom)) };
    }));
    for (const inset of tagInsets) {
      expect(inset.left).toBeGreaterThanOrEqual(14);
      expect(inset.right).toBeGreaterThanOrEqual(14);
      expect(inset.bottom).toBeGreaterThanOrEqual(14);
    }
    const containedPreviews = projectGallery.locator('#more-projects .image-fit-contain .project-image img');
    await expect(containedPreviews).toHaveCount(4);
    for (const image of await containedPreviews.all()) await expect(image).toHaveCSS('object-fit', 'contain');
    for (const image of await projectGallery.locator('#more-projects img').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((node) => node.complete && node.naturalWidth > 0)).toBe(true);
    }
    if (width === 390) {
      await projectGallery.getByRole('button', { name: 'View DavaShow' }).click();
      await expect(page.locator('.dialog-gallery img')).toHaveCount(3);
      await expect.poll(() => page.locator('.dialog-gallery img').evaluateAll((images) => images.every((image) => image.complete && image.naturalWidth > 0))).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.getByRole('button', { name: 'Close details' }).click();
      await projectGallery.getByRole('button', { name: /View TeamFit/ }).click();
      await expect(page.locator('.dialog-gallery img')).toHaveCount(2);
      await expect(page.locator('.dialog-gallery')).toHaveClass(/is-stacked-landscape/);
      await page.locator('.dialog-gallery .gallery-expand').first().click();
      await expect(page.locator('.image-viewer')).toBeVisible();
      const mobileViewer = await page.locator('.image-viewer img').boundingBox();
      expect(mobileViewer.x).toBeGreaterThanOrEqual(0);
      expect(mobileViewer.x + mobileViewer.width).toBeLessThanOrEqual(width + 1);
      await page.keyboard.press('Escape');
      await expect(page.locator('.image-viewer')).toHaveCount(0);
      await page.getByRole('button', { name: 'View system architecture diagram' }).click();
      await expect(page.locator('.image-viewer img')).toHaveAttribute('src', '/images/TeamFit_Architecture.png');
      await page.keyboard.press('Escape');
      await expect(page.locator('.image-viewer')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.getByRole('button', { name: 'Close details' }).click();
      await projectGallery.getByRole('button', { name: 'View E_commerce MVC' }).click();
      await expect(page.locator('.dialog-gallery img')).toHaveCount(2);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.getByRole('button', { name: 'Close details' }).click();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await projectGallery.getByRole('button', { name: 'View less', exact: true }).click();
    await expect(projectGallery.locator('.project-card')).toHaveCount(3);
    if (width === 1440 || width === 390) await page.locator('.site-footer').screenshot({
      path: `.qa/${width}-footer.png`,
      style: '.site-header, .skip-link, .back-top { visibility: hidden !important; }',
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
    await page.screenshot({ path: `.qa/${width}-full.png`, fullPage: true });
  });
}

test('launch intro can be skipped and respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/', { waitUntil: 'commit' });
  const launch = page.locator('.launch-sequence');
  await expect(launch).toBeVisible();
  await page.getByRole('button', { name: 'Skip intro' }).click();
  await expect(launch).toHaveCount(0);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload({ waitUntil: 'commit' });
  await expect(launch).toHaveCount(0);
});

test('left ambient glow follows the home section in the navbar', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const header = page.locator('.site-header');
  await expect(header).toHaveClass(/is-home-active/);
  await expect(header).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await page.evaluate(() => document.querySelector('#about').scrollIntoView({ block: 'start', behavior: 'instant' }));
  await expect(header).not.toHaveClass(/is-home-active/);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(header).toHaveClass(/is-home-active/);
});

test('filters remain visible, skills switch, and dialogs close with focus restored', async ({ page }) => {
  await page.setViewportSize({width:1440,height:900});
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await page.getByRole('button', {name:'Soft skills', exact:true}).click();
  await expect(page.locator('.skill-universe')).toContainText('Communication');
  await page.getByRole('button', {name:'Tools & platforms', exact:true}).click();
  await expect(page.locator('.skill-universe')).toContainText('Docker');
  await page.getByRole('button', {name:'Technical', exact:true}).click();
  await page.getByRole('combobox', {name:'Technical skill group'}).selectOption('Backend');
  await expect(page.locator('.constellation-node')).toHaveCount(4);
  await expect(page.locator('.skill-universe')).toContainText('ASP.NET Core');
  await page.getByRole('combobox', {name:'Technical skill group'}).selectOption('GenAI & Agents');
  await expect(page.locator('.constellation-node')).toHaveCount(5);
  await expect(page.locator('.skill-universe')).toContainText('Generative AI');
  await expect(page.locator('.skill-universe')).toContainText('AI Agents');
  await expect(page.locator('.skill-universe')).toContainText('Agentic AI');
  for (const [filter, count] of [['Academic',3],['Industry',2],['All',3],['Hackathon',2],['Personal',1],['All',3]]) {
    await page.locator('.filter-row').getByRole('button', {name:filter, exact:true}).click();
    await expect(page.locator('.project-card')).toHaveCount(count);
    for (const card of await page.locator('.project-card').all()) {
      await card.scrollIntoViewIfNeeded();
      await expect(card).not.toHaveClass(/is-pending/);
    }
  }
  await expect(page.locator('#projects [role="status"]')).toHaveText('Showing 3 of 12 projects');
  const originalTitles = await page.locator('#projects .project-card h3').allTextContents();
  expect(originalTitles).toEqual(['Natural Language Translation Engine', 'TeamFit \u2014 Workforce Planner', 'Weapon Recognition System']);
  await page.getByRole('button', { name: 'View more (9)' }).click();
  await expect(page.locator('#projects .project-card')).toHaveCount(12);
  await expect(page.locator('#more-projects')).toBeVisible();
  await expect(page.locator('#projects [role="status"]')).toHaveText('Showing 12 of 12 projects');
  const teamFit = page.getByRole('button', { name: 'View TeamFit — Workforce Planner' });
  await expect(page.locator('#more-projects img[src="/images/Insync_hakathon.png"]')).toHaveCSS('padding', '8px');
  await teamFit.click();
  await expect(page.getByRole('dialog')).toContainText('capability gaps');
  for (const image of await page.locator('.detail-dialog .dialog-image img').all()) await expect(image).toHaveCSS('object-fit', 'contain');
  await expect(page.getByRole('dialog')).toContainText('SQL Server');
  await expect(page.getByRole('dialog')).toContainText('availability, recommendation scores, and risk signals');
  await page.getByRole('button', { name: 'Close details' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await teamFit.click();
  await expect(page.locator('.dialog-gallery img')).toHaveCount(2);
  await expect.poll(() => page.locator('.dialog-gallery img').evaluateAll((images) => images.every((image) => image.complete && image.naturalWidth > 0))).toBe(true);
  await expect(page.locator('.dialog-gallery')).toHaveClass(/is-stacked-landscape/);
  await expect(page.locator('.dialog-gallery img').nth(0)).toHaveAttribute('src', '/images/TeamFit_2.png');
  const teamFitRows = await page.locator('.dialog-gallery figure').evaluateAll((figures) => figures.map((figure) => figure.getBoundingClientRect().top));
  expect(teamFitRows[1]).toBeGreaterThan(teamFitRows[0]);
  const architectureOpener = page.getByRole('button', { name: 'View system architecture diagram' });
  await architectureOpener.click();
  await expect(page.locator('.image-viewer')).toBeVisible();
  await expect(page.locator('.image-viewer img')).toHaveAttribute('src', '/images/TeamFit_Architecture.png');
  await expect(page.locator('.image-viewer img')).toHaveCSS('object-fit', 'contain');
  await page.keyboard.press('Escape');
  await expect(page.locator('.image-viewer')).toHaveCount(0);
  await expect(architectureOpener).toBeFocused();
  const screenshotOpener = page.locator('.dialog-gallery .gallery-expand').first();
  await screenshotOpener.click();
  await expect(page.locator('.image-viewer')).toBeVisible();
  await expect(page.locator('.image-viewer img')).toHaveAttribute('src', '/images/TeamFit_2.png');
  await page.getByRole('button', { name: 'Close expanded image' }).click();
  await expect(screenshotOpener).toBeFocused();
  await page.getByRole('button', { name: 'Close details' }).click();
  await page.getByRole('button', { name: 'View less', exact: true }).click();
  await expect(page.locator('#projects .project-card')).toHaveCount(3);
  await page.locator('.filter-row').getByRole('button', { name: 'Engineering', exact: true }).click();
  await page.locator('#projects').getByRole('button', {name:'View more (1)'}).click();
  await expect(page.locator('#projects [role="status"]')).toHaveText('Showing 4 of 4 projects');
  await expect(page.locator('#projects .project-card')).toHaveCount(4);
  await expect(page.locator('#projects')).toContainText('DavaShow');
  await expect(page.locator('#projects')).toContainText('AnalyticalTool');
  await expect(page.locator('#projects')).toContainText('E_commerce MVC');
  const ecommerceCard = page.locator('#projects .project-card').filter({ hasText: 'E_commerce MVC' });
  await expect(ecommerceCard.locator('.project-image img')).toHaveAttribute('src', '/images/E_Commerce_1.png');
  await expect(ecommerceCard.locator('.project-image img')).toHaveCSS('object-fit', 'contain');
  await page.getByRole('button', { name: 'View DavaShow' }).click();
  await expect(page.locator('.dialog-gallery img')).toHaveCount(3);
  const galleryRows = await page.locator('.dialog-gallery figure').evaluateAll((figures) => figures.map((figure) => figure.getBoundingClientRect().top));
  expect(Math.abs(galleryRows[0] - galleryRows[1])).toBeLessThan(1);
  expect(galleryRows[2]).toBeGreaterThan(galleryRows[0]);
  await page.getByRole('button', { name: 'Close details' }).click();
  await page.getByRole('button', { name: 'View AnalyticalTool' }).click();
  await expect(page.locator('.dialog-gallery img')).toHaveCount(3);
  await expect.poll(() => page.locator('.dialog-gallery img').evaluateAll((images) => images.every((image) => image.complete && image.naturalWidth > 0))).toBe(true);
  await expect(page.locator('.dialog-gallery img').nth(2)).toHaveAttribute('alt', 'AnalyticalTool data assistant');
  const analyticalGalleryRows = await page.locator('.dialog-gallery figure').evaluateAll((figures) => figures.map((figure) => figure.getBoundingClientRect().top));
  expect(Math.abs(analyticalGalleryRows[0] - analyticalGalleryRows[1])).toBeLessThan(1);
  expect(analyticalGalleryRows[2]).toBeGreaterThan(analyticalGalleryRows[0]);
  await page.getByRole('button', { name: 'Close details' }).click();
  await page.getByRole('button', { name: 'View E_commerce MVC' }).click();
  await expect(page.locator('.dialog-gallery img')).toHaveCount(2);
  await expect.poll(() => page.locator('.dialog-gallery img').evaluateAll((images) => images.every((image) => image.complete && image.naturalWidth > 0))).toBe(true);
  await expect(page.locator('.dialog-gallery')).toHaveClass(/is-stacked-landscape/);
  await expect(page.locator('.dialog-gallery img').nth(1)).toHaveAttribute('alt', 'E-commerce featured product categories');
  const ecommerceGalleryRows = await page.locator('.dialog-gallery figure').evaluateAll((figures) => figures.map((figure) => figure.getBoundingClientRect().top));
  expect(ecommerceGalleryRows[1]).toBeGreaterThan(ecommerceGalleryRows[0]);
  await page.getByRole('button', { name: 'Close details' }).click();
  await page.locator('.filter-row').getByRole('button', { name: 'All', exact: true }).click();
  await expect(page.locator('#projects .project-card')).toHaveCount(3);
  const opener = page.getByRole('button', { name:'View Weapon Recognition System', exact:true });
  await opener.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('button', {name:'Close details'})).toBeFocused();
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => document.querySelector('dialog').contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(opener).toBeFocused();
  await page.getByRole('button', {name:'View certificate: Eumentis - Internship Completion', exact:true}).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('link', { name:'Open full-size certificate' })).toHaveAttribute('href', '/images/euments.jpg');
  await page.screenshot({ path: '.qa/certificate-dialog.png' });
  await page.getByRole('button', {name:'Close details'}).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('mission screenshots retain colour and brighten subtly on hover and focus', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const card = page.locator('.project-card > button').first();
  const image = card.locator('.project-image img');
  await expect(image).toHaveCSS('filter', 'saturate(0.92) brightness(0.96)');
  await card.hover();
  await expect(image).toHaveCSS('filter', 'saturate(1) brightness(1)');
  await page.mouse.move(0, 0);
  await page.keyboard.press('Tab');
  await card.focus();
  await expect(image).toHaveCSS('filter', 'saturate(1) brightness(1)');
});

for (const width of [1440, 390]) {
  test(`achievement videos open in a blurred, playable dialog at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const videos = [
      ['Smart India Hackathon Winner 2023', '/videos/SIH.mp4'],
      ['Smiths Detection Hackathon Winner', '/videos/Smiths.mp4']
    ];

    for (const [title, source] of videos) {
      const opener = page.getByRole('button', { name: `Watch video: ${title}` });
      await opener.scrollIntoViewIfNeeded();
      await opener.click();
      const dialog = page.getByRole('dialog');
      const video = dialog.locator('video.achievement-video');
      await expect(dialog).toBeVisible();
      await expect(dialog).toHaveAttribute('aria-label', `${title} video`);
      await expect(dialog.locator('.modal-content')).toHaveCount(0);
      await expect(video.locator('source')).toHaveAttribute('src', source);
      await expect(video).toHaveAttribute('autoplay', '');
      await expect.poll(() => video.evaluate((element) => element.readyState >= 2)).toBe(true);
      await expect.poll(() => video.evaluate((element) => !element.paused)).toBe(true);
      const aspect = await video.evaluate((element) => element.videoWidth / element.videoHeight);
      const [dialogBounds, videoBounds] = await Promise.all([dialog.boundingBox(), video.boundingBox()]);
      expect(dialogBounds.width).toBe(width);
      expect(dialogBounds.height).toBe(page.viewportSize().height);
      await expect(dialog).toHaveCSS('border-top-width', '0px');
      expect(Math.abs(videoBounds.width - Math.min(dialogBounds.width, dialogBounds.height * aspect))).toBeLessThan(1);
      expect(Math.abs(videoBounds.height - Math.min(dialogBounds.height, dialogBounds.width / aspect))).toBeLessThan(1);
      await dialog.screenshot({ path: `.qa/${width}-${source.split('/').at(-1).replace('.mp4', '')}-video-dialog.png` });
      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
      await expect(opener).toBeFocused();
    }
  });
}

for (const width of [1440, 390, 320]) {
  test(`achievement dates and locations stay aligned within cards at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const details = [
      ['Smart India Hackathon Winner 2023', 'Dec 21, 2023', 'PSNA, Dindigul, Tamil Nadu'],
      ['Smiths Detection Hackathon Winner', 'Mar 07, 2024', 'Smiths Detection, Pune'],
      ['Project to Product Winner', 'Jun 15, 2024', 'E-Cell, MIT AOE, Pune'],
      ['Endava InSync 2026 — Top 10', 'Aug 23, 2026', 'Bengaluru']
    ];

    for (const [title, date, location] of details) {
      const card = page.locator('.achievement-card').filter({ has: page.getByRole('heading', { name: title }) });
      await expect(card.locator('.achievement-meta')).toContainText(date);
      await expect(card.locator('.achievement-meta')).toContainText(location);
      const cardBounds = await card.boundingBox();
      const metaBounds = await card.locator('.achievement-meta').boundingBox();
      expect(metaBounds.x + metaBounds.width).toBeLessThanOrEqual(cardBounds.x + cardBounds.width - 12);
      const [dateBounds, locationBounds] = await card.locator('.achievement-meta span').evaluateAll((nodes) => nodes.map((node) => {
        const rect = node.getBoundingClientRect();
        return { x: rect.x, y: rect.y, width: rect.width, right: rect.right, whiteSpace: getComputedStyle(node).whiteSpace };
      }));
      expect(locationBounds.y).toBeGreaterThanOrEqual(dateBounds.y - 1);
      expect(dateBounds.whiteSpace).toBe('nowrap');
      expect(dateBounds.x).toBeGreaterThanOrEqual(cardBounds.x);
      expect(locationBounds.right).toBeLessThanOrEqual(cardBounds.x + cardBounds.width);
    }
  });
}

test('mobile navigation, anchors and form validation', async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await page.getByRole('button', {name:'Open navigation'}).click();
  await expect(page.getByRole('button', {name:'Close navigation'})).toHaveAttribute('aria-expanded','true');
  await page.getByRole('navigation').getByRole('link', {name:'Projects', exact:true}).click();
  await expect(page.getByRole('button', {name:'Open navigation'})).toHaveAttribute('aria-expanded','false');
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator('.nav-links a[href="#projects"]')).toHaveAttribute('aria-current', 'location');
  const heading = await page.locator('#projects h2').boundingBox();
  expect(heading.y).toBeGreaterThan(68);
  await page.getByRole('button', {name:'Open navigation'}).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', {name:'Open navigation'})).toBeFocused();
  await page.getByRole('button', {name:'Send message'}).click();
  await expect(page.getByLabel('Name', {exact:true})).toBeFocused();
  await page.getByLabel('Name', {exact:true}).fill('Portfolio review');
  await page.getByLabel('Email', {exact:true}).fill('not-an-email');
  await page.getByRole('button', {name:'Send message'}).click();
  expect(await page.getByLabel('Email', {exact:true}).evaluate((el) => el.validity.typeMismatch)).toBe(true);
  await expect(page.getByText('Your message will be sent directly to my inbox.')).toBeVisible();
});

test('hero motion respects preferences and role changes do not shift the CTAs', async ({ page }) => {
  await page.clock.install();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const heading = page.locator('.hero h1 > .is-active');
  await expect(heading).toHaveText('AI/ML Engineer');
  expect(await page.locator('.hero-portrait').evaluate((node) => getComputedStyle(node).animationName)).toBe('none');
  await page.clock.fastForward(5000);
  await expect(heading).toHaveText('AI/ML Engineer');
  const initial = await page.locator('.hero-actions').boundingBox();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  // Enabling motion starts the entrance animation; measure rotation after it settles.
  await expect(page.locator('.hero-actions')).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  for (const role of ['Software Engineer', 'Full-Stack Developer', 'ML Engineer', 'AI/ML Engineer']) {
    await page.clock.fastForward(4800);
    await expect(heading).toHaveText(role);
    const current = await page.locator('.hero-actions').boundingBox();
    expect(Math.abs(current.y - initial.y)).toBeLessThan(1);
  }
});

for (const width of [1440, 768, 390, 320]) {
  test(`skill constellation labels fit all categories at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/#skills');
    for (const [category,count] of [['Technical',width<=650?9:12],['Soft skills',6],['Tools & platforms',11]]) {
      await page.getByRole('group',{name:'Skill categories',exact:true}).getByRole('button',{name:category,exact:true}).click();
      const graph=page.locator('.constellation-map');
      await expect(graph.locator('.constellation-node')).toHaveCount(count);
      await expect(graph.locator('canvas')).toHaveAttribute('data-active', /./);
      const invalid=await graph.locator('.constellation-node').evaluateAll(nodes=>nodes.filter(node=>{
        const bounds=node.getBoundingClientRect();
        return bounds.left < -1 || bounds.right > innerWidth+1 || node.scrollWidth>node.clientWidth+1;
      }).map(node=>node.textContent));
      expect(invalid).toEqual([]);
      if(category==='Technical') {
        await page.getByRole('combobox',{name:'Technical skill group'}).selectOption('GenAI & Agents');
        await expect(graph.locator('.constellation-node')).toHaveCount(5);
        await expect(graph.getByRole('button',{name:'Explore Agentic AI',exact:true})).toBeVisible();
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    }
  });
}

for (const width of [1440,768,390,320]) {
  test(`certification gallery keeps its responsive preview and Credly link at ${width}px`, async ({page})=>{
    await page.setViewportSize({width,height:900});await page.goto('/#certifications');
    const gallery=page.locator('#certifications');
    const count=width<=360?1:width<=600?2:8;
    await expect(gallery.locator('.certificate-grid-featured .certificate-card')).toHaveCount(count);
    const more=gallery.locator('.certificate-toggle');
    await expect(more).toHaveAttribute('aria-expanded','false');
    await expect(gallery.getByRole('link',{name:'View more on Credly'})).toBeHidden();
    await more.click();await expect(more).toHaveAttribute('aria-expanded','true');
    await expect(gallery.getByRole('link',{name:'View more on Credly'})).toHaveAttribute('href','https://www.credly.com/users/atharva-lokhande.bebd5351');
    const opener=gallery.getByRole('button',{name:'View certificate: Eumentis - Internship Completion',exact:true});
    await opener.click();await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');await expect(opener).toBeFocused();
    await more.click();await expect(more).toHaveAttribute('aria-expanded','false');
    await expect(gallery.getByRole('link',{name:'View more on Credly'})).toBeHidden();
  });
}

test('section reveals and dialogs respect a changed reduced-motion preference',async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/');
  const heading=page.locator('#skills .section-heading');
  await expect(heading).toHaveClass(/is-pending/);
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(heading).not.toHaveClass(/is-pending/);
  await expect(heading).toHaveCSS('opacity','1');
  await page.locator('#certifications .certificate-toggle').click();
  const opener=page.getByRole('button',{name:'View certificate: Eumentis - Internship Completion',exact:true});
  await opener.click();await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');await expect(opener).toBeFocused();
});

test('rocket return progress ring follows scrolling and changing page height', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const control = page.locator('.rocket-return');
  await expect(control).toBeHidden();
  const ring = page.locator('.back-top-progress');
  const checkProgress = async () => {
    await expect.poll(() => ring.evaluate((node) => {
      const range = document.documentElement.scrollHeight - innerHeight;
      const expected = 100 * (1 - Math.min(1, Math.max(0, scrollY / range)));
      return Math.abs(Number(node.getAttribute('stroke-dashoffset')) - expected);
    })).toBeLessThan(.05);
  };
  for (const fraction of [.25, .6, 1]) {
    await page.evaluate((value) => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * value), fraction);
    await expect(control).toBeVisible();
    await checkProgress();
  }
  await expect.poll(() => ring.getAttribute('stroke-dashoffset').then(Number)).toBeLessThan(.1);
  await expect(control.locator('.return-rocket')).toBeVisible();
  await expect(control).toHaveCSS('mix-blend-mode', 'normal');
  await page.screenshot({ path: '.qa/back-top-dark.png' });
  await page.locator('#certifications').evaluate((node) => window.scrollTo(0, node.offsetTop));
  await checkProgress();
  await page.screenshot({ path: '.qa/back-top-light.png' });
  await page.locator('#certifications .certificate-toggle').click();
  await checkProgress();
  await control.hover();
  await expect(control.locator('.return-rocket')).toBeVisible();
  await control.focus();
  await expect(control).toBeFocused();
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(control).toBeHidden();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 1000));
  await expect(control).toBeVisible();
});

test('Instagram contact link restores the original profile and fits mobile', async ({ page }) => {
  await page.goto('/');
  const link = page.locator('.contact-links').getByRole('link', { name: /Instagram/ });
  const quote = page.locator('.contact-quote');
  await expect(link).toHaveAttribute('href', 'https://www.instagram.com/atharva__lokhande/');
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(quote).toContainText('Make technology feel human.');
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await quote.scrollIntoViewIfNeeded();
    await link.scrollIntoViewIfNeeded();
    await expect(link).toBeVisible();
    expect(await quote.evaluate((node) => {
      const bounds = node.getBoundingClientRect();
      return bounds.left >= 0 && bounds.right <= innerWidth && node.scrollWidth <= node.clientWidth;
    })).toBe(true);
    expect(await link.evaluate((node) => {
      const bounds = node.getBoundingClientRect();
      return bounds.left >= 0 && bounds.right <= innerWidth && node.scrollWidth <= node.clientWidth;
    })).toBe(true);
  }
});

test('mobile menu closes smoothly without leaving hidden links interactive', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const menu = page.locator('#main-navigation');
  const toggle = page.locator('.menu-toggle');
  await expect(menu).toHaveAttribute('inert', '');
  await toggle.click();
  await expect(menu).toHaveCSS('opacity', '1');
  await expect(menu).toHaveCSS('visibility', 'visible');
  await toggle.click();
  await expect(menu).toHaveAttribute('inert', '');
  await expect(menu).toHaveAttribute('aria-hidden', 'true');
  await expect(menu).toHaveCSS('transition-duration', '0.2s, 0.24s, 0s');
  await expect(menu).toBeHidden();
  await toggle.click();
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(menu).toBeHidden();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(menu).toBeVisible();
  await expect(menu).not.toHaveAttribute('inert');
  await expect(menu.getByRole('link', { name: 'Projects', exact: true })).toBeVisible();
});

test('content transitions settle after rapid filters and honor reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Soft skills', exact: true }).click();
  await expect(page.locator('.constellation-node')).toHaveCount(6);
  await expect(page.locator('.content-transition[data-transitioning]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Tools & platforms', exact: true }).click();
  await expect(page.locator('.constellation-node')).toHaveCount(11);
  await page.locator('.filter-row').scrollIntoViewIfNeeded();
  for (const name of ['Academic', 'Industry', 'Personal', 'All']) {
    await page.getByRole('button', { name, exact: true }).evaluate((node) => node.click());
  }
  await expect(page.locator('.project-card')).toHaveCount(3);
  await expect(page.locator('.content-transition[data-transitioning]')).toHaveCount(0);
  await expect.poll(() => page.locator('.content-transition').evaluateAll((nodes) => nodes.some((node) => node.getAnimations({ subtree: true }).some((animation) => animation.playState === 'running')))).toBe(false);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Personal', exact: true }).click();
  await expect(page.locator('.project-card')).toHaveCount(1);
  await expect(page.locator('.content-transition[data-transitioning]')).toHaveCount(0);
  expect(await page.locator('.content-transition').evaluateAll((nodes) => nodes.flatMap((node) => node.getAnimations()).length)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('touch controls provide press feedback without motion when reduced', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'no-preference' });
  await context.addInitScript(() => sessionStorage.setItem('atharva-universe-entered', '1'));
  const page = await context.newPage();
  try {
    await page.goto(process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:5178/');
    const toggle = page.locator('.menu-toggle');
    const bounds = await toggle.boundingBox();
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    await page.mouse.down();
    await expect(toggle).toHaveCSS('opacity', '0.85');
    await expect(toggle).toHaveCSS('transform', 'matrix(0.98, 0, 0, 0.98, 0, 0)');
    await page.mouse.up();
    await expect(toggle).toHaveCSS('opacity', '1');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.mouse.down();
    await expect(toggle).toHaveCSS('transform', 'none');
    await page.mouse.up();
  } finally { await context.close(); }
});

for (const width of [1440, 390]) {
  test(`experience timeline reveals smoothly at ${width}px and respects reduced motion`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const items = page.locator('.timeline-item');
    await expect(items).toHaveCount(6);
    const companyLinks = page.locator('.timeline-company-link');
    await expect(companyLinks).toHaveCount(5);
    await expect(companyLinks.filter({ has: page.locator('img[src="/images/endava.png"]') }).first()).toHaveAttribute('href', 'https://www.endava.com/');
    await expect(companyLinks.filter({ has: page.locator('img[src="/images/autotechnik-mark.svg"]') })).toHaveAttribute('href', 'https://www.autotechnik.in/');
    await expect(companyLinks.filter({ has: page.locator('img[src="/images/eumentis-white.png"]') })).toHaveAttribute('href', 'https://eumentis.com/');
    for (const link of await companyLinks.all()) await expect(link).toHaveAttribute('target', '_blank');
    await expect(items.first()).toHaveClass(/is-pending/);
    await expect(items.first().locator('.timeline-content')).toHaveCSS('opacity', '0');
    for (const item of await items.all()) {
      await item.scrollIntoViewIfNeeded();
      await expect(item).not.toHaveClass(/is-pending/);
      for (const selector of ['.timeline-marker', '.timeline-date', '.timeline-content']) {
        await expect(item.locator(selector)).toHaveCSS('opacity', '1');
        await expect(item.locator(selector)).toHaveCSS('transform', 'none');
      }
    }
    await page.locator('#experience').screenshot({ path: `.qa/${width}-experience-motion.png`, style: '.site-header, .skip-link, .back-top { visibility: hidden !important; }' });
    await page.reload();
    await expect(items.first()).toBeAttached();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const item of await items.all()) {
      await expect(item).not.toHaveClass(/is-pending/);
      await expect(item.locator('.timeline-content')).toHaveCSS('opacity', '1');
      await expect(item.locator('.timeline-content')).toHaveCSS('transition-duration', '0s');
      await expect(item.locator('.timeline-content')).toHaveCSS('transform', 'none');
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
