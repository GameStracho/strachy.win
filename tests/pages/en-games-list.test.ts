import { afterAll, beforeAll, expect, test } from 'bun:test';
import type { Page } from 'playwright';
import { BASE_URL, newPage } from '../helpers';

let page: Page;

beforeAll(async () => {
  page = await newPage();
  await page.goto(`${BASE_URL}/en/games/`);
}, 15_000);

afterAll(async () => {
  await page.context().close();
});

test('title is "Games | strachy.win"', async () => {
  expect(await page.title()).toBe('Games | strachy.win');
});

test('has exactly one h1 reading "Games"', async () => {
  expect(await page.locator('h1').count()).toBe(1);
  expect(await page.locator('h1').textContent()).toContain('Games');
});

test('Pong is shown in the Godot section with an SVG icon', async () => {
  const section = page.locator('section', { has: page.getByRole('heading', { name: 'Godot' }) });
  expect(await section.count()).toBe(1);
  expect(await section.locator('a[href="/en/games/pong/"]').textContent()).toContain('Pong');
  expect(await section.locator('img[src="/images/games/game.svg"]').count()).toBeGreaterThanOrEqual(
    1
  );
});

test('game card is square with the icon above the name', async () => {
  const card = page.locator('a[href="/en/games/pong/"]');
  const layout = await card.evaluate((element) => {
    const { width, height, flexDirection } = getComputedStyle(element);
    return {
      width: Number.parseFloat(width),
      height: Number.parseFloat(height),
      flexDirection,
      children: Array.from(element.children, (child) => child.tagName),
    };
  });
  expect(layout.width).toBe(160);
  expect(layout.height).toBe(160);
  expect(layout.flexDirection).toBe('column');
  expect(layout.children).toEqual(['IMG', 'SPAN']);
});

test('game card fits on narrow screens', async () => {
  await page.setViewportSize({ width: 375, height: 812 });
  const card = page.locator('a[href="/en/games/pong/"]');
  const bounds = await card.boundingBox();
  if (!bounds) throw new Error('Game card should have a bounding box');
  expect(bounds.width).toBeLessThanOrEqual(160);
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(375);
  await page.setViewportSize({ width: 1280, height: 800 });
});

test('engine section title has a one-pixel divider', async () => {
  const dividers = page.locator('section > div > .h-px');
  expect(await dividers.count()).toBeGreaterThanOrEqual(1);
  const heights = await dividers.evaluateAll((elements) =>
    elements.map((element) => getComputedStyle(element).height)
  );
  expect(heights.every((height) => height === '1px')).toBe(true);
});

test('Games is linked in the navbar after Blog', async () => {
  const links = await page
    .locator('nav')
    .evaluate((nav) =>
      Array.from(nav.querySelectorAll('a'), (link) => link.getAttribute('href')).filter((href) =>
        ['/en/blog', '/en/games', '/en/finished-games'].includes(href ?? '')
      )
    );
  expect(links.slice(0, 3)).toEqual(['/en/blog', '/en/games', '/en/finished-games']);
});

test('search hides sections without matching games', async () => {
  const search = page.locator('input[name="search"]');
  await search.fill('no matching game');
  expect(await page.locator('section').count()).toBe(0);
  expect(await page.getByText('No games found.').count()).toBe(1);
  await search.fill('Pong');
  expect(await page.locator('section').count()).toBe(1);
});

test('search query is initialized from and synchronized to the q URL parameter', async () => {
  await page.goto(`${BASE_URL}/en/games/?q=Pong&keep=me`);
  const search = page.locator('input[name="search"]');
  await search.waitFor({ state: 'visible' });
  expect(await search.inputValue()).toBe('Pong');

  const query = 'Pong & friends';
  await search.fill(query);
  await page.waitForFunction(
    (expected) => new URL(window.location.href).searchParams.get('q') === expected,
    query
  );
  expect(new URL(page.url()).searchParams.get('keep')).toBe('me');

  await search.fill('');
  await page.waitForFunction(() => !new URL(window.location.href).searchParams.has('q'));
  expect(new URL(page.url()).searchParams.get('keep')).toBe('me');
});
