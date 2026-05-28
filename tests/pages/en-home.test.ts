import { test, expect, beforeAll, afterAll } from 'bun:test';
import { newPage, BASE_URL } from '../helpers';
import type { Page } from 'playwright';

let page: Page;

beforeAll(async () => {
  page = await newPage();
  await page.goto(`${BASE_URL}/en/`);
}, 15_000);

afterAll(async () => {
  await page.context().close();
});

test('html lang is "en"', async () => {
  expect(await page.getAttribute('html', 'lang')).toBe('en');
});

test('title is "strachy.win"', async () => {
  expect(await page.title()).toBe('strachy.win');
});

test('meta description is present', async () => {
  const content = await page.getAttribute('meta[name="description"]', 'content');
  expect(content).toBeTruthy();
});

test('has exactly one h1 reading "My Projects"', async () => {
  expect(await page.locator('h1').count()).toBe(1);
  expect(await page.locator('h1').textContent()).toContain('My Projects');
});

test('has five project cards', async () => {
  expect(await page.locator('main article').count()).toBe(5);
});

test('WIP badge appears only on the "20 Games Challenge" card', async () => {
  expect(await page.locator('text=WIP').count()).toBe(1);
  const wipCard = page.locator('article', { has: page.locator('text=WIP') });
  expect(await wipCard.locator('h2').textContent()).toContain('20 Games Challenge');
});

test('"20 Games Challenge" card has a link to /en/20-games-challenge/', async () => {
  expect(await page.locator('a[href="/en/20-games-challenge/"]').count()).toBe(1);
});

test('nav logo links to /en/', async () => {
  expect(await page.locator('nav a').first().getAttribute('href')).toBe('/en/');
});

test('EN is shown as active span (not a link) in nav', async () => {
  expect(await page.locator('nav span:has-text("EN")').count()).toBe(1);
  expect(await page.locator('nav a:has-text("EN")').count()).toBe(0);
});

test('CS language link is present in nav', async () => {
  expect(await page.locator('#lang-cs').count()).toBe(1);
});

test('no back link is present', async () => {
  expect(await page.locator('a:has-text("←")').count()).toBe(0);
});

test('footer contains the author name', async () => {
  expect(await page.locator('footer').textContent()).toContain('Tomáš Strachoň');
});

test('footer contains "All rights reserved."', async () => {
  expect(await page.locator('footer').textContent()).toContain('All rights reserved.');
});
