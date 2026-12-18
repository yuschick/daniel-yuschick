import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';

/*
 ** Screenshots a story from Storybook's dev server, which compiles only the
 ** story it's asked for. A static build compiles every story in the repo and
 ** rebuilds for the smallest change, so it's never used here.
 */

const START_TIMEOUT_MS = 180_000;

const { values } = parseArgs({
  options: { story: { type: 'string' }, output: { type: 'string' } },
});
if (!values.story || !values.output) {
  throw new Error('Usage: capture-story.js --story <id> --output <file.png>');
}

// Playwright belongs to @dy/storybook, so resolve it from there.
const require = createRequire(resolve('apps/docs/package.json'));
const { chromium } = require('playwright');

/** Asks the OS for a free port, so concurrent builds never collide. */
function findFreePort() {
  return new Promise((done, fail) => {
    const probe = createServer();
    probe.once('error', fail);
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close(() => done(port));
    });
  });
}

const port = await findFreePort();
const storybook = spawn(
  'pnpm',
  [
    '--filter',
    '@dy/storybook',
    'exec',
    'storybook',
    'dev',
    '--ci',
    '--no-open',
    '--disable-telemetry',
    '--port',
    String(port),
  ],
  { stdio: 'ignore', detached: true },
);
const stopStorybook = () => {
  try {
    // Negative pid: the whole group, since pnpm starts storybook as a child.
    process.kill(-storybook.pid, 'SIGTERM');
  } catch {
    // Already gone.
  }
};
process.on('exit', stopStorybook);

const origin = `http://127.0.0.1:${port}`;
const deadline = Date.now() + START_TIMEOUT_MS;
while (true) {
  try {
    if ((await fetch(`${origin}/iframe.html`)).ok) break;
  } catch {
    // Not listening yet.
  }
  if (Date.now() > deadline) {
    stopStorybook();
    throw new Error('Storybook did not start in time.');
  }
  await new Promise((wait) => setTimeout(wait, 500));
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1000, height: 800 },
  });
  page.setDefaultTimeout(START_TIMEOUT_MS);
  await page.goto(`${origin}/iframe.html?id=${values.story}&viewMode=story`);
  await page.locator('#storybook-root > *').first().waitFor();
  await page.screenshot({ path: resolve(values.output), fullPage: true });
  console.log(resolve(values.output));
} finally {
  await browser.close();
  stopStorybook();
}
