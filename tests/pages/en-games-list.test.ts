import { test, expect, beforeAll, afterAll } from 'bun:test';
import { newPage, BASE_URL } from '../helpers';
import type { Page } from 'playwright';

let page: Page;

beforeAll(async () => {
  page = await newPage();
  await page.goto(`${BASE_URL}/en/20-games-challenge/`);
}, 15_000);

afterAll(async () => {
  await page.context().close();
});

test('title is "20 Games Challenge | strachy.win"', async () => {
  expect(await page.title()).toBe('20 Games Challenge | strachy.win');
});

test('has exactly one h1 reading "20 Games Challenge"', async () => {
  expect(await page.locator('h1').count()).toBe(1);
  expect(await page.locator('h1').textContent()).toContain('20 Games Challenge');
});

test('section heading reads "Games"', async () => {
  expect(await page.locator('h2').textContent()).toContain('Games');
});

test('back link points to /en/ with label "← Projects"', async () => {
  const backLink = page.locator('a', { hasText: '← Projects' });
  expect(await backLink.count()).toBe(1);
  expect(await backLink.getAttribute('href')).toBe('/en/');
});

test('Pong list item text includes "#1" and "Pong"', async () => {
  const row = page.locator('li a', { hasText: 'Pong' });
  expect(await row.count()).toBe(1);
  expect(await row.textContent()).toContain('#1');
  expect(await row.textContent()).toContain('Pong');
});

test('Pong list item links to /en/20-games-challenge/pong/', async () => {
  expect(await page.locator('a[href="/en/20-games-challenge/pong/"]').count()).toBe(1);
});
