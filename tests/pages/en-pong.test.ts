import { afterAll, beforeAll, expect, test } from 'bun:test';
import type { Page } from 'playwright';
import pong from '../../src/content/games/pong.json';
import { BASE_URL, newPage } from '../helpers';

let page: Page;

beforeAll(async () => {
  page = await newPage();
  await page.goto(`${BASE_URL}/en/games/pong/`);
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

test('"Description" section heading is present', async () => {
  expect(await page.locator('h2', { hasText: 'Description' }).count()).toBe(1);
});

test('English description is present', async () => {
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

test('game details are rendered from JSON metadata', async () => {
  expect(await page.locator('li', { hasText: 'Genre: Sports' }).count()).toBe(1);
  expect(await page.locator('li', { hasText: 'Players: 2' }).count()).toBe(1);
  expect(await page.locator('li', { hasText: 'Platforms: Web' }).count()).toBe(1);
  expect(await page.locator('li', { hasText: 'Engine: Godot' }).count()).toBe(1);
  const releaseDate = new Date(`${pong.releaseDate}T00:00:00`).toLocaleDateString('en', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  expect(await page.locator('li', { hasText: `Release date: ${releaseDate}` }).count()).toBe(1);
});

test('canvas has width=1152 and height=648', async () => {
  expect(await page.getAttribute('canvas#canvas', 'width')).toBe('1152');
  expect(await page.getAttribute('canvas#canvas', 'height')).toBe('648');
});

test('game assets load only after Play and fullscreen can be minimized', async () => {
  expect(await page.locator('script[src="/games/pong/Pong.js"]').count()).toBe(0);
  expect(await page.locator('script[src="/games/pong/init.js"]').count()).toBe(0);
  expect(await page.locator('#game-fullscreen').isVisible()).toBe(false);

  const loadedScripts: string[] = [];
  await page.route('**/games/pong/Pong.js', async (route) => {
    loadedScripts.push('engine');
    await route.fulfill({
      contentType: 'application/javascript',
      body: 'window.pongEngineLoaded = true;',
    });
  });
  await page.route('**/games/pong/init.js', async (route) => {
    loadedScripts.push('init');
    await route.fulfill({
      contentType: 'application/javascript',
      body: "document.getElementById('status')?.remove();",
    });
  });

  await page.locator('#game-play').click();
  await page.getByRole('button', { name: 'Fullscreen' }).waitFor({ state: 'visible' });
  expect(loadedScripts).toEqual(['engine', 'init']);

  await page.locator('#game-fullscreen').click();
  const minimizeButton = page.getByRole('button', { name: 'Minimize' });
  await minimizeButton.waitFor({ state: 'visible' });
  await minimizeButton.click();
  expect(
    await page.locator('#game-wrapper').evaluate((wrapper) => wrapper.parentElement?.tagName)
  ).toBe('SECTION');
});

test('game icon sits beside the left-aligned title', async () => {
  const header = page.locator('article > header');
  expect(await header.locator('img[src="/images/games/game.svg"]').count()).toBe(1);
  expect(await header.locator('h1').count()).toBe(1);
  expect(await header.locator('div.flex > img + h1').count()).toBe(1);
});

test('back link points to /en/games/ with label "← Games"', async () => {
  const backLink = page.locator('a', { hasText: '← Games' });
  expect(await backLink.count()).toBe(1);
  expect(await backLink.getAttribute('href')).toBe('/en/games/');
});

test('#game-wrapper has max-width:1152px inline style', async () => {
  const style = await page.getAttribute('#game-wrapper', 'style');
  expect(style).toMatch(/max-width:\s*1152px/);
});

test('Unity WebGL loader receives asset URLs from the game JSON config', async () => {
  await page.goto(`${BASE_URL}/en/games/pong/`);
  await page.locator('#game-wrapper').evaluate((wrapper) => {
    wrapper.setAttribute('data-game-engine', 'Unity');
    wrapper.setAttribute(
      'data-unity-config',
      JSON.stringify({
        dataFile: 'Build/Pong.data',
        frameworkFile: 'Build/Pong.framework.js',
        wasmFile: 'Build/Pong.wasm',
        streamingAssetsDir: 'StreamingAssets',
        companyName: 'Test',
        productName: 'Pong',
        productVersion: '1.0',
      })
    );
  });
  await page.route('**/games/pong/Pong.js', async (route) => {
    await route.fulfill({
      contentType: 'application/javascript',
      body: `window.createUnityInstance = async (_canvas, config, progress) => {
        window.unityConfigForTest = config;
        progress(1);
        document.getElementById('status')?.remove();
        return { Quit: async () => {} };
      };`,
    });
  });

  await page.locator('#game-play').click();
  await page.getByRole('button', { name: 'Fullscreen' }).waitFor({ state: 'visible' });
  const config = await page.evaluate(
    () =>
      (window as typeof window & { unityConfigForTest?: Record<string, string> }).unityConfigForTest
  );
  expect(config?.dataUrl).toBe('/games/pong/Build/Pong.data');
  expect(config?.frameworkUrl).toBe('/games/pong/Build/Pong.framework.js');
  expect(config?.codeUrl).toBe('/games/pong/Build/Pong.wasm');
  expect(config?.streamingAssetsUrl).toBe('/games/pong/StreamingAssets');
});
