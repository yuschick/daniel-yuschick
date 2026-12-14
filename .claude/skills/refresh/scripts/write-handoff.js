import { mkdirSync, writeFileSync } from 'node:fs';

import { handoffDirectory, main } from '../../_shared/scripts/handoff.js';
import { git } from '../../_shared/scripts/verification.js';
import { describeUpdate } from './describe-update.js';
import { readUpdate } from './read-update.js';

// The branch is refresh/<slug>, and /pr runs check-update.js on that article.
const branch = git(['branch', '--show-current']).output;
const slug = branch.replace(/^refresh\//, '');
if (slug === branch) throw new Error('Run this on a refresh/<slug> branch.');

const sections = describeUpdate(await readUpdate(slug));
const body = Object.entries(sections).map(
  ([heading, text]) => `## ${heading}\n\n${text}\n`,
);
mkdirSync(handoffDirectory(branch), { recursive: true });
writeFileSync(`${handoffDirectory(branch)}/body.md`, body.join('\n'));
await main({ skill: 'refresh', draft: true });
