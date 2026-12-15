import { test, expect } from '@playwright/test';

test.use({ reducedMotion: 'no-preference' });

test('launch, returning visit and replay preserve access to the portfolio', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  // Observe the short boot stages from the first DOM commit, even on a busy machine.
  await page.addInitScript(() => {
    window.__uplinkStages = [];
    new MutationObserver(() => {
      const launch = document.querySelector('.launch-sequence');
      if (!launch || window.__uplinkStages.at(-1)?.phase === launch.dataset.phase) return;
      const console = launch.querySelector('.launch-console');
      window.__uplinkStages.push({ phase: launch.dataset.phase, consoleHidden: console ? getComputedStyle(console).visibility === 'hidden' : true });
    }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-phase'] });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const launch = page.getByRole('dialog', { name: "Enter Atharva's Universe" });
  await expect(launch).toBeVisible();
  await expect(launch).toHaveAttribute('data-phase', 'ready');
  const stages = await page.evaluate(() => window.__uplinkStages);
  expect(stages.map((stage) => stage.phase)).toEqual(['uplinking', 'connected', 'ready']);
  expect(stages.slice(0, 2).every((stage) => stage.consoleHidden)).toBe(true);
  await expect(page.locator('#home')).toHaveCSS('opacity', '0');
  await expect(page.locator('#main-content')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(page.locator('main')).toHaveAttribute('inert', '');
  await expect(page.getByRole('button', { name: 'Skip intro' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('button', { name: 'Launch it for yourself' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(launch).toHaveAttribute('data-phase', 'running');
  await expect(launch).toHaveAttribute('data-phase', 'reveal', { timeout: 11000 });
  await expect(page.locator('#home')).toHaveAttribute('data-entry', 'revealing');
  await expect(page.locator('.launch-earth')).toHaveCount(1);
  await expect(page.locator('.hero-portrait')).toHaveCSS('transform', 'none');
  await expect(page.locator('.hero-portrait')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.hero-copy > p').first()).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.launch-topline')).toHaveCSS('opacity', '0');
  await expect.poll(() => page.locator('#home').evaluate((node) => Number(getComputedStyle(node).opacity))).toBeGreaterThan(.1);
  await page.screenshot({ path: '.qa/earth-reveal.png' });
  await expect(launch).toHaveCount(0, { timeout: 12000 });
  await expect(page.locator('main')).not.toHaveAttribute('inert');
  await expect(page.getByRole('link', { name: 'Explore my work' })).toBeFocused();
  await page.reload();
  await expect(launch).toHaveCount(0);
  await page.getByRole('button', { name: 'Back to space' }).click();
  await expect(launch).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(launch).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Back to space' })).toBeFocused();
  expect(errors).toEqual([]);
});

test('command entry gives useful feedback and can launch with Enter', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.launch-sequence')).toHaveAttribute('data-phase', 'ready');
  const input = page.getByLabel('~/atharva/universe');
  await input.fill('help');
  await input.press('Enter');
  await expect(page.locator('#launch-reply')).toContainText('enter directly');
  await input.fill('python atharva.py');
  await input.press('Enter');
  await expect(page.locator('.launch-sequence')).toHaveAttribute('data-phase', 'running');
  await page.getByRole('button', { name: 'Skip intro' }).click();
  await expect(page.locator('.launch-sequence')).toHaveCount(0);
});

test('entry sound needs a gesture and remembers a muted preference', async ({ page }) => {
  await page.addInitScript(() => {
    window.__entryNotes = 0;
    const OriginalAudio = window.AudioContext;
    window.AudioContext = class extends OriginalAudio {
      createOscillator() {
        const oscillator = super.createOscillator();
        const start = oscillator.start.bind(oscillator);
        oscillator.start = (...args) => { window.__entryNotes++; return start(...args); };
        return oscillator;
      }
    };
  });
  await page.goto('/');
  await expect(page.locator('.launch-sequence')).toHaveAttribute('data-phase', 'ready');
  expect(await page.evaluate(() => window.__entryNotes)).toBe(0);
  await page.getByRole('button', { name: 'Mute entry sound' }).click();
  await page.getByRole('button', { name: 'Launch it for yourself' }).click();
  await expect(page.locator('.launch-sequence')).toHaveCount(0, { timeout: 12000 });
  expect(await page.evaluate(() => window.__entryNotes)).toBe(0);
  await page.getByRole('button', { name: 'Back to space' }).click();
  await expect(page.locator('.launch-sequence')).toHaveAttribute('data-phase', 'ready');
  await expect(page.getByRole('button', { name: 'Enable entry sound' })).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: 'Enable entry sound' }).click();
  expect(await page.evaluate(() => window.__entryNotes)).toBe(0);
  await page.getByRole('button', { name: 'Launch it for yourself' }).click();
  await expect.poll(() => page.evaluate(() => window.__entryNotes)).toBe(4);
});

for (const [width, height] of [[390, 844], [320, 667], [844, 390], [1440, 900]]) {
  test(`launch fits ${width}x${height} and leaves the page usable`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const launch = page.locator('.launch-sequence');
    await expect(launch).toHaveAttribute('data-phase', 'ready');
    await expect(page.locator('.nebula-backdrop')).toHaveCount(0);
    await expect(page.locator('.living-starfield')).toHaveAttribute('data-running', 'true');
    await expect(page.locator('.launch-earth')).toHaveCount(1);
    const dimensions = await launch.evaluate((node) => ({ width: node.clientWidth, content: node.scrollWidth }));
    expect(dimensions.content).toBeLessThanOrEqual(dimensions.width + 1);
    if (width === 1440) {
      const terminal = await launch.locator('.launch-console').boundingBox();
      expect(terminal.width).toBeLessThan(800);
      expect(terminal.height).toBeLessThan(330);
    }
    const button = page.getByRole('button', { name: 'Launch it for yourself' });
    await button.scrollIntoViewIfNeeded();
    await expect(button).toBeInViewport();
    await page.screenshot({ path: `.qa/launch-${width}x${height}.png` });
    await page.getByRole('button', { name: 'Skip intro' }).click();
    await expect(launch).toHaveCount(0);
    expect(await page.locator('body').evaluate((node) => node.style.overflow)).not.toBe('hidden');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
  });
}

test('deep links and reduced motion bypass the intro', async ({ page }) => {
  await page.goto('/#skills');
  await expect(page.locator('.launch-sequence')).toHaveCount(0);
  await expect(page.locator('#skills h2')).toBeInViewport();
  await expect(page.locator('#skills .cosmic-stars')).toHaveCSS('animation-name', 'stellar-drift');
  await expect(page.locator('#skills .cosmic-stars')).toHaveCSS('animation-play-state', 'running');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.launch-sequence')).toHaveCount(0);
  await page.getByRole('link', { name: 'Explore my work' }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator('.journey-transit')).toHaveCount(0);
});

test('navigation travels to the correct section and clears the transition', async ({ page }) => {
  await page.goto('/#home');
  await page.getByRole('button', { name: 'Skip intro' }).click();
  await page.getByRole('link', { name: 'Explore my work' }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator('.journey-transit')).toBeVisible();
  await expect(page.locator('.journey-transit')).toHaveCount(0, { timeout: 3000 });
  await expect(page.locator('#projects')).toBeFocused();
  await expect(page.locator('#projects .film-title')).toBeInViewport();await page.locator('#projects .film-footer a').click();await expect(page.locator('#projects h2')).toBeInViewport();
});
