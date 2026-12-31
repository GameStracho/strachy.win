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
  expect(await page.locator('p', { hasText: 'Pong is a simple two-player game' }).count()).toBe(1);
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

test('player has 1152x648 viewport metadata', async () => {
  const player = page.locator('[data-game-player]');
  expect(await player.getAttribute('id')).toBe('game-wrapper-desktop');
  expect(await player.getAttribute('data-game-width')).toBe('1152');
  expect(await player.getAttribute('data-game-height')).toBe('648');
  expect(await player.getAttribute('data-entry-url')).toBe(
    `/games/pong/${pong.webBuilds.desktop.entryHtml}`
  );
});

test('selects the available desktop build and stores it in the URL', async () => {
  expect(await page.getByRole('tab').count()).toBe(1);
  expect(await page.getByRole('tab', { name: 'Desktop' }).getAttribute('aria-selected')).toBe(
    'true'
  );
  expect(new URL(page.url()).searchParams.get('version')).toBe('desktop');
  expect(await page.locator('[data-build-panel="desktop"]').isVisible()).toBe(true);
});

test('game assets load only after Play and fullscreen can be minimized', async () => {
  const desktopBuild = pong.webBuilds.desktop;
  expect(await page.locator('[data-game-frame-slot] iframe').count()).toBe(0);
  expect(await page.locator('[data-game-fullscreen]').isVisible()).toBe(false);
  expect(await page.locator('[data-game-play] use').getAttribute('href')).toBe(
    '/images/games/icons/play.svg#icon'
  );
  expect(await page.locator('[data-game-fullscreen] use').getAttribute('href')).toBe(
    '/images/games/icons/fullscreen.svg#icon'
  );

  const originalTitle = await page.title();
  const originalFavicon = await page.locator('head link[rel~="icon"]').getAttribute('href');

  let loadedEntry = false;
  await page.route(`**/games/pong/${desktopBuild.entryHtml}`, async (route) => {
    loadedEntry = true;
    await route.fulfill({
      contentType: 'text/html',
      body: '<!DOCTYPE html><html><head><title>Pong (DEBUG)</title></head><body>OK</body></html>',
    });
  });

  await page.locator('[data-game-play]').click();
  await page.getByRole('button', { name: 'Fullscreen' }).waitFor({ state: 'visible' });
  expect(loadedEntry).toBe(true);
  expect(await page.title()).toBe(originalTitle);
  expect(await page.locator('head link[rel~="icon"]').count()).toBe(1);
  expect(await page.locator('head link[rel~="icon"]').getAttribute('href')).toBe(originalFavicon);

  await page.locator('[data-game-fullscreen]').click();
  const minimizeButton = page.getByRole('button', { name: 'Minimize' });
  await minimizeButton.waitFor({ state: 'visible' });
  expect(await minimizeButton.locator('use').getAttribute('href')).toBe(
    '/images/games/icons/minimize.svg#icon'
  );
  const hitMinimize = await minimizeButton.evaluate((button) => {
    const rect = button.getBoundingClientRect();
    const topEl = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    return button.contains(topEl);
  });
  expect(hitMinimize).toBe(true);
  expect(await page.locator('main').evaluate((el) => getComputedStyle(el).zIndex)).toBe('100');

  await minimizeButton.click();
  expect(await minimizeButton.isVisible()).toBe(false);
  expect(await page.locator('main').evaluate((el) => getComputedStyle(el).zIndex)).toBe('auto');
  expect(
    await page
      .locator('#game-wrapper-desktop')
      .evaluate((wrapper) => wrapper.parentElement?.tagName)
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
  expect(await article.locator('h3').count()).toBe(3);

  const headings = await article
    .locator('h3')
    .evaluateAll((elements) => elements.map((element) => element.getAttribute('class')));
  expect(headings).toEqual([null, null, '!mt-4']);

  const sections = article.locator(':scope > section');
  expect(await sections.count()).toBe(4);
  expect(await sections.nth(1).getAttribute('class')).toBe('mb-8');
  expect(await sections.nth(2).getAttribute('class')).toBe('mb-8');
  expect(await sections.nth(3).getAttribute('class')).toBe('mb-8');
});

test('back link points to /en/games/ with label "← Games"', async () => {
  const backLink = page.locator('a', { hasText: '← Games' });
  expect(await backLink.count()).toBe(1);
  expect(await backLink.getAttribute('href')).toBe('/en/games/');
});

test('#game-wrapper has max-width:1152px inline style', async () => {
  const style = await page.getAttribute('#game-wrapper-desktop', 'style');
  expect(style).toMatch(/max-width:\s*1152px/);
});

test('Unity game page renders iframe entry URLs for desktop and mobile builds', async () => {
  await page.goto(`${BASE_URL}/en/games/tyrian/`);
  expect(await page.getByRole('tab', { name: 'Desktop' }).getAttribute('aria-selected')).toBe(
    'true'
  );
  expect(await page.locator('#game-wrapper-desktop').getAttribute('data-entry-url')).toBe(
    '/games/tyrian/desktop/index.html'
  );
  expect(await page.locator('[data-game-frame-slot] iframe').count()).toBe(0);

  await page.getByRole('tab', { name: 'Mobile' }).click();
  expect(new URL(page.url()).searchParams.get('version')).toBe('mobile');
  expect(await page.locator('#game-wrapper-mobile').getAttribute('data-entry-url')).toBe(
    '/games/tyrian/mobile/index.html'
  );
});

test('switching build tabs updates the URL and hides desktop controls', async () => {
  await page.goto(`${BASE_URL}/en/games/pong/?version=desktop`);
  await page.locator('[data-build-tabs]').evaluate((tabList) => {
    const desktopTab = tabList.querySelector<HTMLButtonElement>('[data-build-tab="desktop"]');
    const desktopPanel = document.querySelector<HTMLElement>('[data-build-panel="desktop"]');
    if (!desktopTab || !desktopPanel) throw new Error('Desktop build tab or panel is missing.');

    const mobileTab = desktopTab.cloneNode(true) as HTMLButtonElement;
    mobileTab.id = 'game-build-tab-mobile';
    mobileTab.dataset.buildTab = 'mobile';
    mobileTab.setAttribute('aria-controls', 'game-build-panel-mobile');
    mobileTab.setAttribute('aria-selected', 'false');
    mobileTab.tabIndex = -1;
    mobileTab.textContent = 'Mobile';
    tabList.append(mobileTab);

    const mobilePanel = desktopPanel.cloneNode(true) as HTMLElement;
    mobilePanel.id = 'game-build-panel-mobile';
    mobilePanel.dataset.buildPanel = 'mobile';
    mobilePanel.setAttribute('aria-labelledby', 'game-build-tab-mobile');
    mobilePanel.hidden = true;
    mobilePanel.querySelector('section')?.remove();
    const mobileWrapper = mobilePanel.querySelector<HTMLElement>('[data-game-player]');
    if (!mobileWrapper) throw new Error('Cloned mobile game player is missing.');
    mobileWrapper.id = 'game-wrapper-mobile';
    mobileWrapper.dataset.gameVariant = 'mobile';
    mobileWrapper.dataset.engineJs = 'mobile/index.js';
    desktopPanel.after(mobilePanel);
    tabList.dataset.initialized = 'false';
  });
  await page.evaluate(() => window.dispatchEvent(new PopStateEvent('popstate')));

  await page.getByRole('tab', { name: 'Mobile' }).click();
  expect(new URL(page.url()).searchParams.get('version')).toBe('mobile');
  expect(await page.locator('[data-build-panel="mobile"]').isVisible()).toBe(true);
  expect(await page.locator('[data-build-panel="desktop"]').isVisible()).toBe(false);
  expect(
    await page.locator('[data-build-panel="mobile"] h3', { hasText: 'Controls' }).count()
  ).toBe(0);
});
