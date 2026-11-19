import { afterAll, beforeAll, expect, test } from 'bun:test';
import type { Page } from 'playwright';
import { BASE_URL, newPage } from '../helpers';

let page: Page;

beforeAll(async () => {
  page = await newPage();
  await page.goto(`${BASE_URL}/en/20-games-challenge/pong/`);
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

test('"About" section heading is present', async () => {
  expect(await page.locator('h2', { hasText: 'About' }).count()).toBe(1);
});

test('English trivia text is present', async () => {
  expect(await page.locator('p', { hasText: 'Pong is one of the earliest' }).count()).toBe(1);
});

test('"Controls" section heading is present', async () => {
  expect(await page.locator('h2', { hasText: 'Controls' }).count()).toBe(1);
});

test('W/S player 1 control is listed', async () => {
  expect(await page.locator('li', { hasText: 'W / S' }).count()).toBe(1);
  expect(await page.locator('li', { hasText: 'player 1 movement' }).count()).toBe(1);
});

test('arrow key player 2 control is listed', async () => {
  expect(await page.locator('li', { hasText: '↑ / ↓' }).count()).toBe(1);
  expect(await page.locator('li', { hasText: 'player 2 movement' }).count()).toBe(1);
});

test('canvas has width=1152 and height=648', async () => {
  expect(await page.getAttribute('canvas#canvas', 'width')).toBe('1152');
  expect(await page.getAttribute('canvas#canvas', 'height')).toBe('648');
});

test('game engine script is present in the DOM', async () => {
  expect(await page.locator('script[src="/games/pong/Pong.js"]').count()).toBe(1);
});

test('game init script is present in the DOM', async () => {
  expect(await page.locator('script[src="/games/pong/init.js"]').count()).toBe(1);
});

test('back link points to /en/20-games-challenge/ with label "← 20 Games Challenge"', async () => {
  const backLink = page.locator('a', { hasText: '← 20 Games Challenge' });
  expect(await backLink.count()).toBe(1);
  expect(await backLink.getAttribute('href')).toBe('/en/20-games-challenge/');
});

test('#game-wrapper has max-width:1152px inline style', async () => {
  const style = await page.getAttribute('#game-wrapper', 'style');
  expect(style).toMatch(/max-width:\s*1152px/);
});
