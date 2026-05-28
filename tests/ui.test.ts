import { test, expect, describe } from 'bun:test';
import { newPage, BASE_URL } from './helpers';

// ─── Dark mode ───────────────────────────────────────────────────────────────

describe('Dark mode', () => {
  test('no dark class on a fresh page load (light preference)', async () => {
    const page = await newPage();
    try {
      await page.goto(`${BASE_URL}/en/`);
      const hasDark = await page.evaluate(() =>
        document.documentElement.classList.contains('dark'),
      );
      expect(hasDark).toBe(false);
    } finally {
      await page.context().close();
    }
  });

  test('toggle adds the dark class and writes localStorage', async () => {
    const page = await newPage();
    try {
      await page.goto(`${BASE_URL}/en/`);
      await page.click('#theme-toggle');
      const hasDark = await page.evaluate(() =>
        document.documentElement.classList.contains('dark'),
      );
      const theme = await page.evaluate(() => localStorage.getItem('theme'));
      expect(hasDark).toBe(true);
      expect(theme).toBe('dark');
    } finally {
      await page.context().close();
    }
  });

  test('toggling twice removes the dark class and sets light in localStorage', async () => {
    const page = await newPage();
    try {
      await page.goto(`${BASE_URL}/en/`);
      await page.click('#theme-toggle');
      await page.click('#theme-toggle');
      const hasDark = await page.evaluate(() =>
        document.documentElement.classList.contains('dark'),
      );
      const theme = await page.evaluate(() => localStorage.getItem('theme'));
      expect(hasDark).toBe(false);
      expect(theme).toBe('light');
    } finally {
      await page.context().close();
    }
  });

  test('dark class is applied on load when localStorage.theme is "dark"', async () => {
    const page = await newPage();
    try {
      // First visit to set localStorage
      await page.goto(`${BASE_URL}/en/`);
      await page.evaluate(() => localStorage.setItem('theme', 'dark'));
      // Navigate to a different page; the inline init script must restore dark mode
      await page.goto(`${BASE_URL}/en/20-games-challenge/`);
      const hasDark = await page.evaluate(() =>
        document.documentElement.classList.contains('dark'),
      );
      expect(hasDark).toBe(true);
    } finally {
      await page.context().close();
    }
  });
});

// ─── Language switcher (JS-patched hrefs) ────────────────────────────────────

describe('Language switcher', () => {
  async function assertLangHref(
    path: string,
    elementId: string,
    expectedHref: string,
  ): Promise<void> {
    const page = await newPage();
    try {
      await page.goto(`${BASE_URL}${path}`);
      const href = await page.locator(`#${elementId}`).getAttribute('href');
      expect(href).toBe(expectedHref);
    } finally {
      await page.context().close();
    }
  }

  test('/en/ → #lang-cs href is /cs/', () =>
    assertLangHref('/en/', 'lang-cs', '/cs/'));

  test('/cs/ → #lang-en href is /en/', () =>
    assertLangHref('/cs/', 'lang-en', '/en/'));

  test('/en/20-games-challenge/ → #lang-cs href is /cs/20-games-challenge/', () =>
    assertLangHref('/en/20-games-challenge/', 'lang-cs', '/cs/20-games-challenge/'));

  test('/cs/20-games-challenge/ → #lang-en href is /en/20-games-challenge/', () =>
    assertLangHref('/cs/20-games-challenge/', 'lang-en', '/en/20-games-challenge/'));

  test('/en/20-games-challenge/pong/ → #lang-cs href is /cs/20-games-challenge/pong/', () =>
    assertLangHref('/en/20-games-challenge/pong/', 'lang-cs', '/cs/20-games-challenge/pong/'));

  test('/cs/20-games-challenge/pong/ → #lang-en href is /en/20-games-challenge/pong/', () =>
    assertLangHref('/cs/20-games-challenge/pong/', 'lang-en', '/en/20-games-challenge/pong/'));
});

// ─── Footer ──────────────────────────────────────────────────────────────────

describe('Footer', () => {
  test('footer year matches the current calendar year', async () => {
    const page = await newPage();
    try {
      await page.goto(`${BASE_URL}/en/`);
      const year = await page.locator('#footer-year').textContent();
      expect(year).toBe(String(new Date().getFullYear()));
    } finally {
      await page.context().close();
    }
  });
});

// ─── Accessibility ───────────────────────────────────────────────────────────

describe('Dark mode toggle aria-label', () => {
  test('toggle has correct aria-label on the English page', async () => {
    const page = await newPage();
    try {
      await page.goto(`${BASE_URL}/en/`);
      expect(await page.locator('#theme-toggle').getAttribute('aria-label')).toBe(
        'Toggle dark mode',
      );
    } finally {
      await page.context().close();
    }
  });

  test('toggle has correct aria-label on the Czech page', async () => {
    const page = await newPage();
    try {
      await page.goto(`${BASE_URL}/cs/`);
      expect(await page.locator('#theme-toggle').getAttribute('aria-label')).toBe(
        'Přepnout tmavý režim',
      );
    } finally {
      await page.context().close();
    }
  });
});
