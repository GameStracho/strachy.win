import { expect, test } from '@playwright/test';

test.describe('Theme auto-detection and override', () => {
  test('applies dark theme when browser prefers dark', async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: 'dark' });
    const page = await context.newPage();
    await page.goto('/en/');

    const hasDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    expect(hasDark).toBe(true);
    await context.close();
  });

  test('applies light theme when browser prefers light', async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: 'light' });
    const page = await context.newPage();
    await page.goto('/en/');

    const hasDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    expect(hasDark).toBe(false);
    await context.close();
  });

  test('defaults to dark theme when browser has no preference', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.addInitScript(() => {
      window.matchMedia = ((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      })) as unknown as typeof window.matchMedia;
    });
    await page.goto('/en/');

    const hasDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    expect(hasDark).toBe(true);
    await context.close();
  });

  test('button overrides browser dark setting to light and persists across navigation', async ({
    browser,
  }) => {
    const context = await browser.newContext({ colorScheme: 'dark' });
    const page = await context.newPage();
    await page.goto('/en/');

    // Initially dark
    expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(
      true
    );

    // Click toggle button to switch to light
    await page.click('#theme-toggle');
    expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(
      false
    );
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('light');

    // Navigate to another page, theme should stay light
    await page.goto('/en/20-games-challenge/');
    expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(
      false
    );

    await context.close();
  });

  test('button overrides browser light setting to dark and persists across navigation', async ({
    browser,
  }) => {
    const context = await browser.newContext({ colorScheme: 'light' });
    const page = await context.newPage();
    await page.goto('/en/');

    // Initially light
    expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(
      false
    );

    // Click toggle button to switch to dark
    await page.click('#theme-toggle');
    expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(
      true
    );
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('dark');

    // Navigate to another page, theme should stay dark
    await page.goto('/en/20-games-challenge/');
    expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(
      true
    );

    await context.close();
  });
});
