import { expect, test } from '@playwright/test';

// ---------------------------------------------------------------------------
// Helper: fetch a URL without following redirects and return the response.
// ---------------------------------------------------------------------------
async function fetchNoFollow(request: import('@playwright/test').APIRequestContext, path: string) {
  return request.fetch(path, {
    maxRedirects: 0,
    // Treat 3xx as non-error so the response object is returned rather than thrown
    failOnStatusCode: false,
  });
}

// ---------------------------------------------------------------------------
// Root "/" — redirect based on Accept-Language
// ---------------------------------------------------------------------------
test.describe('Language auto-redirect from /', () => {
  test('redirects to /cs/ when Accept-Language is Czech', async ({ browser }) => {
    // Playwright translates `locale` into the Accept-Language request header.
    const context = await browser.newContext({ locale: 'cs-CZ' });
    const page = await context.newPage();
    await page.goto('/');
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

  test('redirects to /cs/ when Accept-Language prefers cs over en (bare locale)', async ({
    browser,
  }) => {
    const context = await browser.newContext({ locale: 'cs' });
    const page = await context.newPage();
    await page.goto('/');
    expect(page.url()).toContain('/cs/');
    await context.close();
  });
});

// ---------------------------------------------------------------------------
// Paths without any locale prefix → redirect to /en/{path}
// ---------------------------------------------------------------------------
test.describe('Paths with no locale prefix redirect to /en/', () => {
  test('/blog/ → /en/blog/', async ({ request }) => {
    const res = await fetchNoFollow(request, '/blog/');
    expect(res.status()).toBe(302);
    expect(res.headers()['location']).toBe('/en/blog/');
  });

  test('/projects/ → /en/projects/', async ({ request }) => {
    const res = await fetchNoFollow(request, '/projects/');
    expect(res.status()).toBe(302);
    expect(res.headers()['location']).toBe('/en/projects/');
  });

  test('/finished-games/ → /en/finished-games/', async ({ request }) => {
    const res = await fetchNoFollow(request, '/finished-games/');
    expect(res.status()).toBe(302);
    expect(res.headers()['location']).toBe('/en/finished-games/');
  });

  test('/20-games-challenge/ → /en/games/', async ({ request }) => {
    const res = await fetchNoFollow(request, '/20-games-challenge/');
    expect(res.status()).toBe(302);
    expect(res.headers()['location']).toBe('/en/games/');
  });

  test('/20-games-challenge/pong/ → /en/games/pong/', async ({ request }) => {
    const res = await fetchNoFollow(request, '/20-games-challenge/pong/');
    expect(res.status()).toBe(302);
    expect(res.headers()['location']).toBe('/en/games/pong/');
  });

  test('/cs/20-games-challenge/pong/ → /cs/games/pong/', async ({ request }) => {
    const res = await fetchNoFollow(request, '/cs/20-games-challenge/pong/');
    expect(res.status()).toBe(302);
    expect(res.headers()['location']).toBe('/cs/games/pong/');
  });
});

// ---------------------------------------------------------------------------
// Paths with an unsupported locale prefix → strip it, redirect to /en/{rest}
// ---------------------------------------------------------------------------
test.describe('Paths with unsupported locale prefix redirect to /en/', () => {
  test('/de/blog/ → /en/blog/', async ({ request }) => {
    const res = await fetchNoFollow(request, '/de/blog/');
    expect(res.status()).toBe(302);
    expect(res.headers()['location']).toBe('/en/blog/');
  });

  test('/fr/projects/ → /en/projects/', async ({ request }) => {
    const res = await fetchNoFollow(request, '/fr/projects/');
    expect(res.status()).toBe(302);
    expect(res.headers()['location']).toBe('/en/projects/');
  });

  test('/de-DE/blog/ → /en/blog/ (locale with region)', async ({ request }) => {
    const res = await fetchNoFollow(request, '/de-DE/blog/');
    expect(res.status()).toBe(302);
    expect(res.headers()['location']).toBe('/en/blog/');
  });

  test('/de/ (root of unsupported locale) → /en/', async ({ request }) => {
    const res = await fetchNoFollow(request, '/de/');
    expect(res.status()).toBe(302);
    expect(res.headers()['location']).toBe('/en/');
  });
});

// ---------------------------------------------------------------------------
// Valid locale prefixes — must NOT be redirected
// ---------------------------------------------------------------------------
test.describe('Valid locale paths pass through without extra redirect', () => {
  test('/en/ resolves normally (not redirected again)', async ({ request }) => {
    const res = await fetchNoFollow(request, '/en/');
    // Astro may issue its own trailing-slash normalisation, but it must NOT
    // redirect back to /en/ in an infinite loop — status should be 200 or a
    // Astro-internal redirect, never back to a different locale.
    expect([200, 301, 302]).toContain(res.status());
    if (res.status() !== 200) {
      expect(res.headers()['location']).toMatch(/^\/en/);
    }
  });

  test('/cs/ resolves normally (not redirected to /en/)', async ({ request }) => {
    const res = await fetchNoFollow(request, '/cs/');
    expect([200, 301, 302]).toContain(res.status());
    if (res.status() !== 200) {
      expect(res.headers()['location']).toMatch(/^\/cs/);
    }
  });

  test('/en/blog/ resolves normally', async ({ request }) => {
    const res = await fetchNoFollow(request, '/en/blog/');
    expect([200, 301, 302]).toContain(res.status());
    if (res.status() !== 200) {
      expect(res.headers()['location']).toMatch(/^\/en/);
    }
  });

  test('/cs/blog/ resolves normally', async ({ request }) => {
    const res = await fetchNoFollow(request, '/cs/blog/');
    expect([200, 301, 302]).toContain(res.status());
    if (res.status() !== 200) {
      expect(res.headers()['location']).toMatch(/^\/cs/);
    }
  });
});
