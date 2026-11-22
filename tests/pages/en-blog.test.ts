import { afterAll, beforeAll, expect, test } from 'bun:test';
import type { Page } from 'playwright';
import { BASE_URL, newPage } from '../helpers';

let page: Page;

beforeAll(async () => {
  page = await newPage();
  await page.goto(`${BASE_URL}/en/blog/web-v1-0-0/`);
}, 15_000);

afterAll(async () => {
  await page.context().close();
});

test('blog post markdown links have target="_blank"', async () => {
  const link = page.locator('article a[href="https://strachy.win"]');
  expect(await link.count()).toBe(1);
  expect(await link.getAttribute('target')).toBe('_blank');
});

test('project details markdown links have target="_blank"', async () => {
  await page.goto(`${BASE_URL}/cs/projects/golfmania/`);
  const link = page.locator('article a[href="https://pb138-admin.strachy.win"]');
  expect(await link.count()).toBe(1);
  expect(await link.getAttribute('target')).toBe('_blank');
});
