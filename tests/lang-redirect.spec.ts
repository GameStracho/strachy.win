import { test, expect } from '@playwright/test';

test.describe('Language auto-redirect from /', () => {
  test('redirects to /cs/ when Accept-Language is Czech', async ({ browser }) => {
    // Create a context with Czech as the preferred browser language.
    // Playwright translates `locale` into the Accept-Language request header.
    const context = await browser.newContext({ locale: 'cs-CZ' });
    const page = await context.newPage();

    await page.goto('/');

    // Should have been redirected to the Czech locale
    expect(page.url()).toContain('/cs/');
    await context.close();
  });

  test('redirects to /en/ when Accept-Language is English', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'en-US' });
    const page = await context.newPage();

    await page.goto('/');

    expect(page.url()).toContain('/en/');
    await context.close();
  });

  test('redirects to /en/ when Accept-Language is an unsupported language', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'de-DE' });
    const page = await context.newPage();

    await page.goto('/');

    expect(page.url()).toContain('/en/');
    await context.close();
  });

  test('redirects to /cs/ when Accept-Language prefers cs over en', async ({ browser }) => {
    // locale: 'cs' without region code
    const context = await browser.newContext({ locale: 'cs' });
    const page = await context.newPage();

    await page.goto('/');

    expect(page.url()).toContain('/cs/');
    await context.close();
  });
});
