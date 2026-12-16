import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { addRun, findFinishedSkill } from './record-usage.js';

const run = (skill, session, startedAt, seconds = 10) => ({
  skill,
  session,
  startedAt,
  seconds,
  turns: 1,
  listCostUSD: 0.1,
  models: {},
});

describe('findFinishedSkill', () => {
  it('finds the skill whose handoff was written', () => {
    assert.equal(
      findFinishedSkill({
        command:
          'node .claude/skills/implement/scripts/write-handoff.js --title "feat(react): add Chip"',
        output:
          'node_modules/.cache/skills/implement/chip/handoff.json\nNext: /pr',
      }),
      'implement',
    );
  });

  it('ignores a handoff that failed', () => {
    assert.equal(
      findFinishedSkill({
        command: 'node .claude/skills/spec/scripts/write-handoff.js --title x',
        output: 'ERROR: Commit the work first',
      }),
      null,
    );
  });

  it('leaves the skills that measure themselves alone', () => {
    for (const skill of ['patch', 'refresh']) {
      assert.equal(
        findFinishedSkill({
          command: `node .claude/skills/${skill}/scripts/write-handoff.js --title x`,
          output: 'handoff.json',
        }),
        null,
      );
    }
  });

  it('finds a review once its result is recorded', () => {
    assert.equal(
      findFinishedSkill({
        command:
          'node .claude/skills/review/scripts/check-review.js --component chip',
        output: 'RESULT: PASS',
      }),
      'review',
    );
    assert.equal(
      findFinishedSkill({
        command:
          'node .claude/skills/review/scripts/check-review.js --component chip',
        output: 'No report yet',
      }),
      null,
    );
  });

  it('ignores every other command', () => {
    assert.equal(
      findFinishedSkill({ command: 'git status', output: 'handoff.json' }),
      null,
    );
  });
});

describe('addRun', () => {
  it('replaces the same skill’s run from the same session', () => {
    const runs = addRun(
      [run('implement', 'a', '2026-12-15T10:00:00Z', 10)],
      run('implement', 'a', '2026-12-15T10:00:00Z', 20),
    );
    assert.deepEqual(
      runs.map(({ seconds }) => seconds),
      [20],
    );
  });

  it('keeps runs from other sessions and other skills, oldest first', () => {
    const runs = addRun(
      [
        run('implement', 'b', '2026-12-15T12:00:00Z'),
        run('review', 'a', '2026-12-15T11:00:00Z'),
      ],
      run('implement', 'a', '2026-12-15T10:00:00Z'),
    );
    assert.deepEqual(
      runs.map(({ session, skill }) => `${skill}:${session}`),
      ['implement:a', 'review:a', 'implement:b'],
    );
  });
});
