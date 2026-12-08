import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { project } from './project.js';
import { classifySpecEdits } from './spec-edits.js';

const { specs } = project.paths;

describe('spec edits', () => {
  it('accepts only a spec’s own Markdown', () => {
    const { specs: changed, errors } = classifySpecEdits([
      `${specs}/chip/chip.md`,
      `${specs}/icon-button/icon-button.md`,
    ]);
    assert.deepEqual(changed, ['chip', 'icon-button']);
    assert.deepEqual(errors, []);
  });

  it('refuses facts, misnamed specs and any other file', () => {
    const { specs: changed, errors } = classifySpecEdits([
      `${specs}/chip/chip.facts.json`,
      `${specs}/chip/tag.md`,
      'AGENTS.md',
    ]);
    assert.deepEqual(changed, []);
    assert.equal(errors.length, 3);
  });

  it('leaves /pr’s conformance records out', () => {
    const { specs: changed, errors } = classifySpecEdits([
      `${specs}/chip/chip.md`,
      `${project.paths.evalsLog}/2026-12-08T101500Z-tidy.json`,
    ]);
    assert.deepEqual(changed, ['chip']);
    assert.deepEqual(errors, []);
    assert.deepEqual(
      classifySpecEdits([`${project.paths.evalsLog}/a.json`]).errors,
      ['The branch changes nothing.'],
    );
  });

  it('refuses a branch that changes nothing', () => {
    assert.deepEqual(classifySpecEdits([]).errors, [
      'The branch changes nothing.',
    ]);
  });
});
