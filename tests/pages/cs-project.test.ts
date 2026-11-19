import { afterAll, beforeAll, expect, test } from 'bun:test';
import type { Page } from 'playwright';
import { BASE_URL, newPage } from '../helpers';

let page: Page;

beforeAll(async () => {
  page = await newPage();
  await page.goto(`${BASE_URL}/cs/projects/20-games-challenge/`);
}, 15_000);

afterAll(async () => {
  await page.context().close();
});

test('title is "🎮 20 Games Challenge | strachy.win"', async () => {
  expect(await page.title()).toBe('🎮 20 Games Challenge | strachy.win');
});

test('has h1 with emoji and project title', async () => {
  const h1 = page.locator('h1');
  expect(await h1.count()).toBe(1);
  expect(await h1.textContent()).toContain('🎮 20 Games Challenge');
});

test('has year badge and active badge in Czech', async () => {
  expect(await page.locator('text=2026').count()).toBeGreaterThan(0);
  expect(await page.locator('text=Aktivní').count()).toBeGreaterThan(0);
});

test('has tech stack badges with icons', async () => {
  expect(await page.locator('text=Godot').count()).toBeGreaterThan(0);
  expect(await page.locator('header svg').count()).toBeGreaterThan(0);
});

test('has project links', async () => {
  const overviewLink = page.locator('header a[href="/cs/20-games-challenge/"]');
  expect(await overviewLink.count()).toBe(1);
});

test('has back link pointing to /cs/ with label "← Moje projekty"', async () => {
  const backLink = page.locator('a[data-direction="back"]');
  expect(await backLink.count()).toBe(1);
  expect(await backLink.getAttribute('href')).toBe('/cs/');
  expect(await backLink.textContent()).toContain('Moje projekty');
});

test('has screenshot gallery', async () => {
  const gallery = page.locator('blog-gallery');
  expect(await gallery.count()).toBe(1);
});
