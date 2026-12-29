import { afterAll, beforeAll, expect, test } from 'bun:test';
import type { Page } from 'playwright';
import { BASE_URL, newPage } from './helpers';

// A single shared page is used for the entire navigation suite.
// Each test picks up where the previous left off, simulating a real user session.
let page: Page;

beforeAll(async () => {
  page = await newPage();
}, 10_000);

afterAll(async () => {
  await page.context().close();
});

test('Home → Pong project → Pong game', async () => {
  await page.goto(`${BASE_URL}/en/`);
  await page.locator('a[href="/en/projects/pong/"]').click();
  await page.waitForURL('**/en/projects/pong/');
  expect(new URL(page.url()).pathname).toBe('/en/projects/pong/');
  await page.locator('a[href="/en/games/pong/"]').click();
  await page.waitForURL('**/en/games/pong/');
  expect(new URL(page.url()).pathname).toBe('/en/games/pong/');
});

test('Pong page → back to games list via back link', async () => {
  await page.locator('a', { hasText: '← Games' }).click();
  await page.waitForURL('**/en/games/');
  expect(new URL(page.url()).pathname).toBe('/en/games/');
});

test('Games list → switch to Czech via language switch', async () => {
  await page.locator('#language-switch').click();
  await page.waitForURL('**/cs/games/');
  expect(new URL(page.url()).pathname).toBe('/cs/games/');
});

test('Switch back to English via language switch', async () => {
  await page.locator('#language-switch').click();
  await page.waitForURL('**/en/games/');
  expect(new URL(page.url()).pathname).toBe('/en/games/');
});
