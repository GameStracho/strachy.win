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
  expect(await page.locator('h3', { hasText: 'Description' }).count()).toBe(1);
});

test('English description is present', async () => {
  expect(await page.locator('p', { hasText: 'Pong is one of the earliest' }).count()).toBe(1);
});

test('"Controls" section heading is present', async () => {
  expect(await page.locator('h3', { hasText: 'Controls' }).count()).toBe(1);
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
  expect(await page.locator('li', { hasText: 'Platforms: Windows, Linux, Web' }).count()).toBe(1);
  const releaseDate = new Date(`${pong.releaseDate}T00:00:00`).toLocaleDateString('en', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  expect(await page.locator('li', { hasText: `Release date: ${releaseDate}` }).count()).toBe(1);
});

test('game information matches the rendered Markdown typography', async () => {
  const markdownPage = await page.context().newPage();
  try {
    await markdownPage.goto(`${BASE_URL}/en/blog/web-v1-0-0/`);
    const gameArticle = page.locator('article > .prose');
    const markdownArticle = markdownPage.locator('article.prose');

    const getTextStyle = (element: Element) => {
      const style = getComputedStyle(element);
      return {
        color: style.color,
        fontSize: style.fontSize,
        lineHeight: style.lineHeight,
        listStyleType: style.listStyleType,
      };
    };

    expect(await gameArticle.locator('p').first().evaluate(getTextStyle)).toEqual(
      await markdownArticle.locator('p').first().evaluate(getTextStyle)
    );
    expect(await gameArticle.locator('ul').first().evaluate(getTextStyle)).toEqual(
      await markdownArticle.locator('ul').first().evaluate(getTextStyle)
    );
    expect(await gameArticle.locator('li').first().evaluate(getTextStyle)).toEqual(
      await markdownArticle.locator('li').first().evaluate(getTextStyle)
    );
  } finally {
    await markdownPage.close();
  }
});

test('canvas has width=1152 and height=648', async () => {
  expect(await page.getAttribute('canvas#canvas', 'width')).toBe('1152');
  expect(await page.getAttribute('canvas#canvas', 'height')).toBe('648');
});

test('game assets load only after Play and fullscreen can be minimized', async () => {
  expect(await page.locator(`script[src="/games/pong/${pong.engineJs}"]`).count()).toBe(0);
  expect(await page.locator('script[src="/games/pong/init.js"]').count()).toBe(0);
  expect(await page.locator('#game-fullscreen').isVisible()).toBe(false);
  expect(await page.locator('#game-play use').getAttribute('href')).toBe(
    '/images/games/icons/play.svg#icon'
  );
  expect(await page.locator('#game-fullscreen use').getAttribute('href')).toBe(
    '/images/games/icons/fullscreen.svg#icon'
  );

  const originalTitle = await page.title();
  const originalFavicon = await page.locator('head link[rel~="icon"]').getAttribute('href');

  const loadedScripts: string[] = [];
  await page.route(`**/games/pong/${pong.engineJs}`, async (route) => {
    loadedScripts.push('engine');
    await route.fulfill({
      contentType: 'application/javascript',
      body: `document.title = 'Pong (DEBUG)';
        const Engine = function () {};
        const favicon = document.querySelector('head link[rel~="icon"]');
        favicon?.setAttribute('href', '/games/pong/Pong.icon.png');
        const injectedFavicon = document.createElement('link');
        injectedFavicon.rel = 'icon';
        injectedFavicon.href = '/games/pong/Pong.icon.png';
        document.head.append(injectedFavicon);
        window.pongEngineLoaded = true;`,
    });
  });
  await page.route('**/games/pong/init.js', async (route) => {
    loadedScripts.push('init');
    await route.fulfill({
      contentType: 'application/javascript',
      body: `if (typeof Engine !== 'function') throw new Error('Engine was not loaded before init');
        document.getElementById('status')?.remove();`,
    });
  });

  await page.locator('#game-play').click();
  await page.getByRole('button', { name: 'Fullscreen' }).waitFor({ state: 'visible' });
  expect(loadedScripts).toEqual(['engine', 'init']);
  expect(await page.title()).toBe(originalTitle);
  expect(await page.locator('head link[rel~="icon"]').count()).toBe(1);
  expect(await page.locator('head link[rel~="icon"]').getAttribute('href')).toBe(originalFavicon);

  await page.locator('#game-fullscreen').click();
  const minimizeButton = page.getByRole('button', { name: 'Minimize' });
  await minimizeButton.waitFor({ state: 'visible' });
  expect(await minimizeButton.locator('use').getAttribute('href')).toBe(
    '/images/games/icons/minimize.svg#icon'
  );
  await minimizeButton.click();
  expect(
    await page.locator('#game-wrapper').evaluate((wrapper) => wrapper.parentElement?.tagName)
  ).toBe('DIV');
});

test('game icon sits beside the left-aligned title', async () => {
  const header = page.locator('article > .prose > header');
  expect(await header.locator('img[src="/images/games/game.svg"]').count()).toBe(1);
  expect(await header.locator('h1').count()).toBe(1);
  expect(await header.locator('div.flex > img + h1').count()).toBe(1);
  const centerOffset = await header.locator('div.flex').evaluate((row) => {
    const icon = row.querySelector('img');
    const title = row.querySelector('h1');
    if (!icon || !title) throw new Error('Game icon or title is missing.');
    const iconRect = icon.getBoundingClientRect();
    const titleRect = title.getBoundingClientRect();
    return Math.abs(iconRect.top + iconRect.height / 2 - (titleRect.top + titleRect.height / 2));
  });
  expect(centerOffset).toBeLessThan(1);
  const iconMargins = await header.locator('img').evaluate((icon) => {
    const style = getComputedStyle(icon);
    return [style.marginTop, style.marginBottom];
  });
  expect(iconMargins).toEqual(['0px', '0px']);
});

test('game page sections use consistent mb-8 spacing', async () => {
  const article = page.locator('article > .prose');
  expect(await article.locator('h3').count()).toBe(4);

  const headings = await article
    .locator('h3')
    .evaluateAll((elements) => elements.map((element) => element.getAttribute('class')));
  expect(headings).toEqual(['!mt-4', null, null, null]);

  const sections = article.locator(':scope > section');
  expect(await sections.count()).toBe(4);
  expect(await sections.nth(0).getAttribute('class')).toBe('mb-8');
  expect(await sections.nth(1).getAttribute('class')).toBe('mb-8');
  expect(await sections.nth(2).getAttribute('class')).toBe('mb-8');

  const spacing = await article.evaluate((root) => {
    const header = root.querySelector('header');
    const parametersHeading = root.querySelector('section h3');
    if (!header || !parametersHeading)
      throw new Error('Game header or Parameters heading is missing.');
    const headingStyle = getComputedStyle(parametersHeading);
    return {
      gapAfterHeader:
        parametersHeading.getBoundingClientRect().top - header.getBoundingClientRect().bottom,
      headingMarginTop: headingStyle.marginTop,
    };
  });
  expect(spacing).toEqual({
    gapAfterHeader: 16,
    headingMarginTop: '16px',
  });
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
  await page.route(`**/games/pong/${pong.engineJs}`, async (route) => {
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
