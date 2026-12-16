/**
 * Visual regression for story tests: where reference screenshots and their
 * diffs live, and whether a story should compare against a reference.
 *
 * References come only from CI's Linux runner, through the Screenshots workflow,
 * because fonts and anti-aliasing render differently on every platform. A story
 * compares its screenshot only when its reference is committed, so a macOS run
 * and a run before the first references land both skip the comparison instead
 * of failing or writing a reference nobody should commit.
 */
import { existsSync } from 'node:fs';
import path from 'node:path';

const SCREENSHOT_DIRECTORY = '__screenshots__';

/**
 * Names a screenshot after itself, the Vitest project, the browser and the
 * platform. The project keeps one project's references, such as a light-mode
 * run's, from overwriting another's.
 */
function getScreenshotFileName({ arg, browserName, ext, platform, project }) {
  const projectName = project.name
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, '-')
    .replaceAll(/^-|-$/g, '');
  // A browser instance's project is named after its browser, such as
  // `storybook (chromium)`, so `browserName` would only repeat it.
  const qualifier = projectName.includes(browserName)
    ? projectName
    : `${projectName}-${browserName}`;
  return `${arg}-${qualifier}-${platform}${ext}`;
}

/** A reference sits beside its story file, in `__screenshots__/<file>/`. */
export function resolveScreenshotPath(data) {
  const { root, screenshotDirectory, testFileDirectory, testFileName } = data;
  return path.resolve(
    root,
    testFileDirectory,
    screenshotDirectory,
    testFileName,
    getScreenshotFileName(data),
  );
}

/**
 * A mismatch's actual image and diff go to the attachments directory, under
 * `screenshots/<file>/`. Vitest's default joins the story file's directory,
 * which climbs out of the attachments directory because the stories live in
 * packages/react.
 */
export function resolveDiffPath(data) {
  const { attachmentsDir, root, testFileName } = data;
  return path.resolve(
    root,
    attachmentsDir,
    'screenshots',
    testFileName,
    getScreenshotFileName(data),
  );
}

/**
 * Whether the story should compare its screenshot named `name`: when the
 * reference for this project, browser and platform is committed, or when
 * `vitest run --update` runs on Linux, which writes it.
 */
export function hasScreenshotReference(context, name) {
  const { project, testPath } = context;
  if (!testPath) {
    throw new Error('Screenshots can only be compared inside a test.');
  }
  const isUpdating =
    project.serializedConfig.snapshotOptions.updateSnapshot === 'all';
  if (isUpdating && process.platform === 'linux') {
    return true;
  }
  const { root } = project.config;
  return existsSync(
    resolveScreenshotPath({
      arg: name,
      browserName: project.config.browser.name,
      ext: '.png',
      platform: process.platform,
      project,
      root,
      screenshotDirectory: SCREENSHOT_DIRECTORY,
      testFileDirectory: path.relative(root, path.dirname(testPath)),
      testFileName: path.basename(testPath),
    }),
  );
}

export const screenshotOptions = {
  resolveDiffPath,
  resolveScreenshotPath,
  screenshotDirectory: SCREENSHOT_DIRECTORY,
};
