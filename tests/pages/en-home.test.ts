import { afterAll, beforeAll, expect, test } from 'bun:test';
import type { Page } from 'playwright';
import { BASE_URL, newPage } from '../helpers';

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

test('has at least five project cards', async () => {
  expect(await page.locator('main article').count()).toBeGreaterThan(4);
});

test('has at least one project with Active badge', async () => {
  expect(await page.locator('text=Active').count()).toBeGreaterThan(0);
});

test('"20 Games Challenge" card has a link to /en/projects/20-games-challenge/', async () => {
  expect(await page.locator('a[href="/en/projects/20-games-challenge/"]').count()).toBe(1);
});

test('nav logo links to /en/', async () => {
  expect(await page.locator('nav a').first().getAttribute('href')).toBe('/en/');
});

test('English is selected in the language switch', async () => {
  expect(await page.locator('#language-switch').getAttribute('aria-checked')).toBe('false');
});

test('language switch is present in nav', async () => {
  expect(await page.locator('#language-switch').count()).toBe(1);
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
