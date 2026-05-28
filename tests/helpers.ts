import { type Browser, type Page } from 'playwright';

export const BASE_URL = process.env.BASE_URL ?? 'http://localhost:4322';

let _browser: Browser | null = null;

export function _setBrowser(b: Browser): void {
  _browser = b;
}

export async function _closeBrowser(): Promise<void> {
  if (_browser) {
    await _browser.close();
    _browser = null;
  }
}

/** Creates a fresh browser context (isolated localStorage/cookies) and returns its page. */
export async function newPage(): Promise<Page> {
  if (!_browser) throw new Error('Browser not initialised — did setup.ts preload run?');
  const ctx = await _browser.newContext({ colorScheme: 'light' });
  return ctx.newPage();
}
