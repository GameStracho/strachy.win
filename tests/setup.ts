import { afterAll, beforeAll } from 'bun:test';
import { chromium } from 'playwright';
import { _closeBrowser, _setBrowser, BASE_URL } from './helpers';

const projectRoot = new URL('..', import.meta.url).pathname;
let _server: ReturnType<typeof Bun.spawn> | null = null;

beforeAll(async () => {
  _server = Bun.spawn(['bun', 'run', 'preview', '--port', '4322'], {
    cwd: projectRoot,
    stdout: 'ignore',
    stderr: 'ignore',
    env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
  });

  // Poll until the preview server is ready (up to 20 s)
  const deadline = Date.now() + 20_000;
  let ready = false;

  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${BASE_URL}/en/`);
      if (res.ok) {
        ready = true;
        break;
      }
    } catch {
      // server not yet accepting connections
    }
    await Bun.sleep(200);
  }

  if (!ready) throw new Error('Preview server did not become ready within 20s');

  _setBrowser(await chromium.launch());
}, 30_000);

afterAll(async () => {
  await _closeBrowser();
  _server?.kill();
});
