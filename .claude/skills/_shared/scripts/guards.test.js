import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, it } from 'node:test';

const SKILLS = new URL('../../', import.meta.url).pathname;

/**
 * The `PreToolUse` block of a skill's frontmatter, from its key to the next
 * hook event or the end of the frontmatter.
 *
 * @param {string} markdown A SKILL.md file
 * @returns {string | undefined}
 */
function preToolUseBlock(markdown) {
  const frontmatter = markdown.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  return frontmatter.match(/^ {2}PreToolUse:\n((?: {4,}.*\n?)*)/m)?.[1];
}

describe('skill guards', () => {
  it('block the tool when a PreToolUse guard fails to run', async () => {
    const guarded = [];
    for (const entry of await readdir(SKILLS, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      let markdown;
      try {
        markdown = await readFile(join(SKILLS, entry.name, 'SKILL.md'), 'utf8');
      } catch {
        continue;
      }
      const block = preToolUseBlock(markdown);
      if (!block) continue;
      guarded.push(entry.name);
      const commands = block.match(/- type: command/g)?.length ?? 0;
      const blocking = block.match(/onFailure: block/g)?.length ?? 0;
      assert.equal(
        blocking,
        commands,
        `${entry.name}: every PreToolUse hook needs onFailure: block, or a hook that fails to run lets the tool through`,
      );
    }
    assert.ok(guarded.length > 0, 'no skill has a PreToolUse guard');
  });
});
