import { test, expect } from 'bun:test';
import { newPage, BASE_URL } from './helpers';

// Playwright is used for all redirect tests because it handles both
// HTTP-level redirects (astro.config.mjs redirects) and meta-refresh
// redirects (Astro.redirect() in static routes) transparently.

test('/ redirects to /en/', async () => {
  const page = await newPage();
  try {
    await page.goto(`${BASE_URL}/`);
    await page.waitForURL(`${BASE_URL}/en/`, { timeout: 5000 });
    expect(new URL(page.url()).pathname).toBe('/en/');
  } finally {
    await page.context().close();
  }
});

test('non-existent page returns HTTP 404', async () => {
  const res = await fetch(`${BASE_URL}/nonexistent-page-xyz/`);
  expect(res.status).toBe(404);
});
