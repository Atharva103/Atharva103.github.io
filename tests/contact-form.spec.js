import { test, expect } from '@playwright/test';

for (const width of [1440, 390]) {
 test(`contact sends in place and preserves failed messages at ${width}`, async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width, height: 844 }, isMobile: width === 390, hasTouch: width === 390, reducedMotion: 'reduce' });
  await context.addInitScript(() => sessionStorage.setItem('atharva-universe-entered', '1'));
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  let payload, calls = 0, finish;
  await page.route('https://formsubmit.co/**', async route => {
   calls++;
   payload = route.request().postDataJSON();
   await new Promise(resolve => { finish = resolve; });
   await route.fulfill({ status: calls === 1 ? 503 : 200, contentType: 'application/json', body: JSON.stringify({ success: calls === 1 ? 'false' : 'true' }) });
  });
  await page.goto('/#contact');
  const form = page.locator('.contact-form-wrap form');
  const send = form.getByRole('button', { name: 'Send message' });
  await send.click();
  await expect(form.getByLabel('Name', { exact: true })).toBeFocused();
  expect(calls).toBe(0);
  await form.getByLabel('Name', { exact: true }).fill('Portfolio visitor');
  await form.getByLabel('Email', { exact: true }).fill('visitor@example.com');
  await form.getByLabel('Message', { exact: true }).fill('Hello, I would like to discuss a project.');
  const originalURL = page.url();
  await send.click();
  await expect.poll(() => calls).toBe(1);
  await expect(form).toHaveAttribute('aria-busy', 'true');
  await expect(form.getByRole('button', { name: 'Sending…' })).toBeDisabled();
  await form.evaluate(el => el.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
  expect(calls).toBe(1);
  expect(payload).toMatchObject({ name: 'Portfolio visitor', email: 'visitor@example.com', _replyto: 'visitor@example.com', _subject: 'Portfolio enquiry from Portfolio visitor', message: 'Hello, I would like to discuss a project.' });
  finish();
  await expect(form.getByRole('status')).toContainText('Could not confirm delivery');
  await expect(form.getByLabel('Message', { exact: true })).toHaveValue('Hello, I would like to discuss a project.');
  await send.focus();
  await send.press('Enter');
  await expect.poll(() => calls).toBe(2);
  finish();
  await expect(form.getByRole('status')).toContainText('Message submitted');
  await expect(form.getByLabel('Message', { exact: true })).toHaveValue('');
  await expect(page).toHaveURL(originalURL);
  expect(await form.locator('[name="_honey"]').isVisible()).toBe(false);
  expect(errors).toEqual([]);
  await context.close();
 });
}
