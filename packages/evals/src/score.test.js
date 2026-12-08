import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

import { scoreTarget, stylesWithin } from './score.js';

/*
 ** A workspace with its own small configs, written outside the repo so this
 ** package's lint never sees its deliberate violations.
 */

let root = '';

/** @type {import('./targets.js').Target} */
const target = { name: 'fixture', workspace: 'app', role: 'app', styles: '.' };

before(async () => {
  root = await mkdtemp(path.join(tmpdir(), 'dy-evals-score-'));
  const workspace = path.join(root, target.workspace);
  await mkdir(path.join(workspace, 'parts'), { recursive: true });
  await writeFile(path.join(root, 'package.json'), '{ "type": "module" }\n');

  await writeFile(
    path.join(workspace, 'eslint.config.js'),
    `export default [
      {
        files: ['**/*.{js,jsx}'],
        languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
        rules: { 'id-length': ['error', { min: 2 }], eqeqeq: 'error' },
      },
    ];\n`,
  );
  await writeFile(
    path.join(workspace, 'stylelint.config.js'),
    "export default { rules: { 'color-no-hex': true } };\n",
  );
  await writeFile(
    path.join(workspace, 'parts', 'Page.jsx'),
    [
      "import { Button } from '@dy/react';",
      '',
      'export const Page = () => (',
      '  <main>',
      '    <Button>Go</Button>',
      '    <a href="/">Home</a>',
      '  </main>',
      ');',
      '// eslint-disable-next-line eqeqeq -- deliberate (TODO: #1)',
      'export const isEmpty = (value) => value == null;',
      'export const x = 1;',
      '',
    ].join('\n'),
  );
  await writeFile(
    path.join(workspace, 'parts', 'page.css'),
    '.page {\n  color: #fff;\n}\n',
  );
  await writeFile(path.join(workspace, 'broken.js'), 'export const = ;\n');
});

after(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('scoreTarget', () => {
  it('scores a workspace with its own configs', async () => {
    const score = await scoreTarget({ root, target });
    const failing = score.conformance.checks
      .filter((check) => check.violations > 0)
      .map((check) => check.id);

    assert.equal(score.medium, 'code');
    assert.deepEqual(failing, ['GEN-02', 'CSS-07', 'baseline:eslint']);
    assert.deepEqual(score.unparsed, ['app/broken.js']);
    assert.equal(score.escapeHatches.total, 1);
    assert.equal(score.escapeHatches.meetingGen01, 1);
    assert.equal(score.adoption?.system, 1);
    assert.equal(score.adoption?.raw, 1);
    assert.equal(score.files, 5);
  });

  it('narrows to a path, styles included', async () => {
    const score = await scoreTarget({
      root,
      target,
      paths: ['app/parts/page.css'],
    });
    assert.equal(score.files, 1);
    assert.deepEqual(score.paths, ['app/parts/page.css']);
    assert.equal(score.adoption?.rate, null);
  });

  it('leaves out adoption for a library', async () => {
    const score = await scoreTarget({
      root,
      target: { ...target, role: 'library' },
    });
    assert.equal(score.adoption, null);
  });
});

describe('stylesWithin', () => {
  const library = { ...target, styles: 'src' };

  it('keeps Stylelint to the folder the workspace lints', () => {
    assert.equal(stylesWithin(library, '.'), 'src');
    assert.equal(
      stylesWithin(library, 'src/components/Button'),
      'src/components/Button',
    );
    assert.equal(stylesWithin(library, 'dist'), null);
    assert.equal(stylesWithin(target, 'parts'), 'parts');
  });
});
