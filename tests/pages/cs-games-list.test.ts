import { afterAll, beforeAll, expect, test } from 'bun:test';
import type { Page } from 'playwright';
import { BASE_URL, newPage } from '../helpers';

let page: Page;

beforeAll(async () => {
  page = await newPage();
  await page.goto(`${BASE_URL}/cs/games/`);
}, 15_000);

afterAll(async () => {
  await page.context().close();
});

test('title is "Hry | strachy.win"', async () => {
  expect(await page.title()).toBe('Hry | strachy.win');
});

test('has exactly one h1 reading "Hry"', async () => {
  expect(await page.locator('h1').count()).toBe(1);
  expect(await page.locator('h1').textContent()).toContain('Hry');
});

test('Pong is shown in the Godot section', async () => {
  const section = page.locator('section', { has: page.getByRole('heading', { name: 'Godot' }) });
  expect(await section.count()).toBe(1);
  expect(await section.locator('a[href="/cs/games/pong/"]').textContent()).toContain('Pong');
});

test('back link on the Pong page returns to the games page', async () => {
  await page.goto(`${BASE_URL}/cs/games/pong/`);
  const backLink = page.locator('a', { hasText: '← Hry' });
  expect(await backLink.count()).toBe(1);
  expect(await backLink.getAttribute('href')).toBe('/cs/games/');
});
