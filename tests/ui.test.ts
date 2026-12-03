import { describe, expect, test } from 'bun:test';
import { BASE_URL, newPage } from './helpers';

// ─── Dark mode ───────────────────────────────────────────────────────────────

describe('Dark mode', () => {
  test('no dark class on a fresh page load (light preference)', async () => {
    const page = await newPage();
    try {
      await page.goto(`${BASE_URL}/en/`);
      const hasDark = await page.evaluate(() =>
        document.documentElement.classList.contains('dark')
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
        document.documentElement.classList.contains('dark')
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
        document.documentElement.classList.contains('dark')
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
        document.documentElement.classList.contains('dark')
      );
      expect(hasDark).toBe(true);
    } finally {
      await page.context().close();
    }
  });

  test('dark class is applied on fresh load when browser prefers dark', async () => {
    const page = await newPage({ colorScheme: 'dark' });
    try {
      await page.goto(`${BASE_URL}/en/`);
      const hasDark = await page.evaluate(() =>
        document.documentElement.classList.contains('dark')
      );
      expect(hasDark).toBe(true);
    } finally {
      await page.context().close();
    }
  });

  test('default theme is dark when browser has no preference (unsupported or no preference)', async () => {
    const page = await newPage();
    try {
      await page.addInitScript(() => {
        // Mock matchMedia so neither light nor dark matches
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
      await page.goto(`${BASE_URL}/en/`);
      const hasDark = await page.evaluate(() =>
        document.documentElement.classList.contains('dark')
      );
      expect(hasDark).toBe(true);
    } finally {
      await page.context().close();
    }
  });

  test('button overrides browser dark setting to light', async () => {
    const page = await newPage({ colorScheme: 'dark' });
    try {
      await page.goto(`${BASE_URL}/en/`);
      // Initially dark because browser prefers dark
      expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(
        true
      );

      // Click button to override to light
      await page.click('#theme-toggle');
      expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(
        false
      );
      expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('light');

      // Reloading or navigating preserves the button override
      await page.goto(`${BASE_URL}/en/20-games-challenge/`);
      expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(
        false
      );
    } finally {
      await page.context().close();
    }
  });

  test('localStorage light override takes precedence over browser dark preference', async () => {
    const page = await newPage({ colorScheme: 'dark' });
    try {
      await page.goto(`${BASE_URL}/en/`);
      await page.evaluate(() => localStorage.setItem('theme', 'light'));
      await page.goto(`${BASE_URL}/en/20-games-challenge/`);
      const hasDark = await page.evaluate(() =>
        document.documentElement.classList.contains('dark')
      );
      expect(hasDark).toBe(false);
    } finally {
      await page.context().close();
    }
  });
});

// ─── Language switcher ──────────────────────────────────────────────────────

describe('Language switcher', () => {
  async function assertLanguageState(path: string, expectedChecked: string): Promise<void> {
    const page = await newPage();
    try {
      await page.goto(`${BASE_URL}${path}`);
      expect(await page.locator('#language-switch').getAttribute('aria-checked')).toBe(
        expectedChecked
      );
    } finally {
      await page.context().close();
    }
  }

  test('/en/ → switch is unchecked', () => assertLanguageState('/en/', 'false'));

  test('/cs/ → switch is checked', () => assertLanguageState('/cs/', 'true'));

  test('/en/20-games-challenge/ → switch starts unchecked', () =>
    assertLanguageState('/en/20-games-challenge/', 'false'));

  test('/cs/20-games-challenge/ → switch starts checked', () =>
    assertLanguageState('/cs/20-games-challenge/', 'true'));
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
        'Toggle dark mode'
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
        'Přepnout tmavý režim'
      );
    } finally {
      await page.context().close();
    }
  });
});

// ─── Anchor scroll offset ────────────────────────────────────────────────────

describe('Anchor link scroll offset', () => {
  test('html applies global scroll-padding-top larger than the sticky navbar', async () => {
    const page = await newPage();
    try {
      for (const path of ['/en/', '/en/projects/strachybot/', '/en/blog/strachybot-v2-1-1/']) {
        await page.goto(`${BASE_URL}${path}`);
        const { scrollPaddingTop, navHeight } = await page.evaluate(() => {
          const padding = Number.parseFloat(
            getComputedStyle(document.documentElement).scrollPaddingTop
          );
          const nav = document.querySelector('nav');
          return {
            scrollPaddingTop: padding,
            navHeight: nav ? nav.getBoundingClientRect().height : 0,
          };
        });
        expect(navHeight).toBeGreaterThan(0);
        expect(scrollPaddingTop).toBeGreaterThan(navHeight);
      }
    } finally {
      await page.context().close();
    }
  });

  test('clicking a same-page anchor link on StrachyBot keeps the heading below the navbar', async () => {
    const page = await newPage();
    try {
      await page.goto(`${BASE_URL}/en/projects/strachybot/`);
      const anchorLink = page.locator('article table a[href="#wordle"]');
      await anchorLink.scrollIntoViewIfNeeded();
      await anchorLink.click();

      const { headingTop, navBottom } = await page.evaluate(() => {
        const heading = document.getElementById('wordle');
        const nav = document.querySelector('nav');
        return {
          headingTop: heading ? heading.getBoundingClientRect().top : -1,
          navBottom: nav ? nav.getBoundingClientRect().bottom : -1,
        };
      });

      expect(navBottom).toBeGreaterThan(0);
      expect(headingTop).toBeGreaterThanOrEqual(navBottom);
    } finally {
      await page.context().close();
    }
  });

  test('navigating directly to a hash URL on StrachyBot keeps the heading below the navbar', async () => {
    const page = await newPage();
    try {
      await page.goto(`${BASE_URL}/cs/projects/strachybot/#wordle`);

      const { headingTop, navBottom } = await page.evaluate(() => {
        const heading = document.getElementById('wordle');
        const nav = document.querySelector('nav');
        return {
          headingTop: heading ? heading.getBoundingClientRect().top : -1,
          navBottom: nav ? nav.getBoundingClientRect().bottom : -1,
        };
      });

      expect(navBottom).toBeGreaterThan(0);
      expect(headingTop).toBeGreaterThanOrEqual(navBottom);
    } finally {
      await page.context().close();
    }
  });
});
