import { test, expect, beforeAll, afterAll } from 'bun:test';
import { newPage, BASE_URL } from './helpers';
import type { Page } from 'playwright';

// A single shared page is used for the entire navigation suite.
// Each test picks up where the previous left off, simulating a real user session.
let page: Page;

beforeAll(async () => {
  page = await newPage();
}, 10_000);

afterAll(async () => {
  await page.context().close();
});

test('Home → 20 Games Challenge via card link', async () => {
  await page.goto(`${BASE_URL}/en/`);
  await page.locator('a[href="/en/projects/20-games-challenge/"]').click();
  await page.waitForURL('**/en/projects/20-games-challenge/');
  expect(new URL(page.url()).pathname).toBe('/en/projects/20-games-challenge/');
  await page.locator('a[href="/en/20-games-challenge/"]').click();
  await page.waitForURL('**/en/20-games-challenge/');
  expect(new URL(page.url()).pathname).toBe('/en/20-games-challenge/');
});

test('Games list → Pong game via list row', async () => {
  await page.locator('a[href="/en/20-games-challenge/pong/"]').click();
  await page.waitForURL('**/en/20-games-challenge/pong/');
  expect(new URL(page.url()).pathname).toBe('/en/20-games-challenge/pong/');
});

test('Pong page → back to games list via back link', async () => {
  await page.locator('a', { hasText: '← 20 Games Challenge' }).click();
  await page.waitForURL('**/en/20-games-challenge/');
  expect(new URL(page.url()).pathname).toBe('/en/20-games-challenge/');
});

test('Games list → back to home via back link', async () => {
  await page.locator('a', { hasText: '← Projects' }).click();
  await page.waitForURL('**/en/');
  expect(new URL(page.url()).pathname).toBe('/en/');
});

test('/en/ → switch to Czech via language switch', async () => {
  await page.locator('#language-switch').click();
  await page.waitForURL('**/cs/');
  expect(new URL(page.url()).pathname).toBe('/cs/');
});

test('/cs/ → switch back to English via language switch', async () => {
  await page.locator('#language-switch').click();
  await page.waitForURL('**/en/');
  expect(new URL(page.url()).pathname).toBe('/en/');
});
