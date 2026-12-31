import { afterAll, beforeAll, expect, test } from 'bun:test';
import type { Page } from 'playwright';
import pong from '../../src/content/games/pong.json';
import { BASE_URL, newPage } from '../helpers';

let page: Page;

beforeAll(async () => {
  page = await newPage();
  await page.goto(`${BASE_URL}/cs/games/pong/`);
}, 15_000);

afterAll(async () => {
  await page.context().close();
});

test('title is "Pong | strachy.win"', async () => {
  expect(await page.title()).toBe('Pong | strachy.win');
});

test('has exactly one h1 reading "Pong"', async () => {
  expect(await page.locator('h1').count()).toBe(1);
  expect(await page.locator('h1').textContent()).toContain('Pong');
});

test('"Popis" section heading is present', async () => {
  expect(await page.locator('h3', { hasText: 'Popis' }).count()).toBe(1);
});

test('Czech description is present', async () => {
  expect(await page.locator('p', { hasText: 'Pong je jednoduchá hra pro 2 hráče' }).count()).toBe(
    1
  );
});

test('"Ovládání" section heading is present', async () => {
  expect(await page.locator('h3', { hasText: 'Ovládání' }).count()).toBe(1);
});

test('W/S player 1 Czech control is listed', async () => {
  expect(await page.locator('li', { hasText: 'W / S' }).count()).toBe(1);
  expect(await page.locator('li', { hasText: 'pohyb hráče 1' }).count()).toBe(1);
});

test('arrow key player 2 Czech control is listed', async () => {
  expect(await page.locator('li', { hasText: '↑ / ↓' }).count()).toBe(1);
  expect(await page.locator('li', { hasText: 'pohyb hráče 2' }).count()).toBe(1);
});

test('Czech game details are rendered from JSON metadata', async () => {
  expect(await page.locator('li', { hasText: 'Žánr: Sportovní' }).count()).toBe(1);
  expect(await page.locator('li', { hasText: 'Počet hráčů: 2' }).count()).toBe(1);
  expect(await page.locator('li', { hasText: 'Platformy: Windows, Linux, Web' }).count()).toBe(1);
  expect(await page.locator('li', { hasText: 'Datum vydání:' }).count()).toBe(1);
});

test('canvas has width=1152 and height=648', async () => {
  expect(await page.getAttribute('[data-game-canvas]', 'width')).toBe('1152');
  expect(await page.getAttribute('[data-game-canvas]', 'height')).toBe('648');
});

test('game assets are not loaded before pressing Play', async () => {
  expect(
    await page.locator(`script[src="/games/pong/${pong.webBuilds.desktop.engineJs}"]`).count()
  ).toBe(0);
  expect(
    await page.locator(`script[src="/games/pong/${pong.webBuilds.desktop.initJs}"]`).count()
  ).toBe(0);
  expect(await page.locator('[data-game-fullscreen]').isVisible()).toBe(false);
});

test('back link points to /cs/games/ with label "← Hry"', async () => {
  const backLink = page.locator('a', { hasText: '← Hry' });
  expect(await backLink.count()).toBe(1);
  expect(await backLink.getAttribute('href')).toBe('/cs/games/');
});

test('#game-wrapper has max-width:1152px inline style', async () => {
  const style = await page.getAttribute('#game-wrapper-desktop', 'style');
  expect(style).toMatch(/max-width:\s*1152px/);
});
