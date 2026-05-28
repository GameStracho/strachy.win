import { test, expect, beforeAll, afterAll } from 'bun:test';
import { newPage, BASE_URL } from '../helpers';
import type { Page } from 'playwright';

let page: Page;

beforeAll(async () => {
  page = await newPage();
  await page.goto(`${BASE_URL}/cs/`);
}, 15_000);

afterAll(async () => {
  await page.context().close();
});

test('html lang is "cs"', async () => {
  expect(await page.getAttribute('html', 'lang')).toBe('cs');
});

test('title is "strachy.win"', async () => {
  expect(await page.title()).toBe('strachy.win');
});

test('meta description is present', async () => {
  const content = await page.getAttribute('meta[name="description"]', 'content');
  expect(content).toBeTruthy();
});

test('has exactly one h1 reading "Moje projekty"', async () => {
  expect(await page.locator('h1').count()).toBe(1);
  expect(await page.locator('h1').textContent()).toContain('Moje projekty');
});

test('has five project cards', async () => {
  expect(await page.locator('main article').count()).toBe(5);
});

test('WIP badge appears on the "20 Games Challenge" card', async () => {
  expect(await page.locator('text=WIP').count()).toBe(1);
  const wipCard = page.locator('article', { has: page.locator('text=WIP') });
  expect(await wipCard.locator('h2').textContent()).toContain('20 Games Challenge');
});

test('nav logo links to /cs/', async () => {
  expect(await page.locator('nav a').first().getAttribute('href')).toBe('/cs/');
});

test('CS is shown as active span (not a link) in nav', async () => {
  expect(await page.locator('nav span:has-text("CS")').count()).toBe(1);
  expect(await page.locator('nav a:has-text("CS")').count()).toBe(0);
});

test('EN language link is present in nav', async () => {
  expect(await page.locator('#lang-en').count()).toBe(1);
});

test('no back link is present', async () => {
  expect(await page.locator('a:has-text("←")').count()).toBe(0);
});

test('footer contains the author name', async () => {
  expect(await page.locator('footer').textContent()).toContain('Tomáš Strachoň');
});

test('footer contains "Všechna práva vyhrazena."', async () => {
  expect(await page.locator('footer').textContent()).toContain('Všechna práva vyhrazena.');
});
