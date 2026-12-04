import { createHash } from 'node:crypto';

import { project } from './project.js';

/*
 ** What a spec commits a build to, with its wording left out. Two specs with the
 ** same contract differ only in formatting, table padding or phrasing, so an edit
 ** between them is editorial and needs no approval: the build PR still shows its
 ** diff. Anything that can change what gets built changes the contract:
 **
 ** - the front matter, the sections and their order, and each table's header
 **   and row keys (its first column: a prop, layer, requirement or decision ID);
 ** - every code span, element, rule ID, decision ID and number, in prose or a cell;
 ** - every word that flips or limits a statement, such as `not`, `only` or `must`.
 **
 ** It's deliberately conservative: a typo fix in a word that matters still asks.
 */

const GUARD_WORDS = [
  'all',
  'always',
  'any',
  'cannot',
  "can't",
  'each',
  'every',
  'except',
  'figma',
  'may',
  'must',
  'never',
  'no',
  'none',
  'not',
  'nothing',
  'only',
  'optional',
  'required',
  'should',
  'unless',
  'without',
  "doesn't",
  "don't",
  "isn't",
  "won't",
  project.approver.toLowerCase(),
];
const GUARD_WORD = new RegExp(
  `(?<![\\w'’-])(?:${GUARD_WORDS.map((word) => word.replace("'", "['’]")).join('|')})(?![\\w'’-])`,
  'gi',
);
const CODE_SPAN = /`+([^`]+)`+/g;
const ELEMENT = /<\/?[a-z][\w-]*/gi;
const IDENTIFIER = /\b[A-Z]+\d*-\d+\b|\bD\d+\b/g;
const NUMBER = /(?<![\w.])\d+(?:\.\d+)?(?:[a-z%]+)?/gi;

const isTableLine = (line) => /^\s*\|/.test(line);
const isDividerLine = (line) => /^\s*\|\s*:?-/.test(line);
const collapse = (text) => text.replace(/\s+/g, ' ').trim();

const toCells = (line) =>
  line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split(/(?<!\\)\|/)
    .map(collapse);

/** Every term in a stretch of text, in a stable order, with code spans first. */
function toTerms(text) {
  const spans = [...text.matchAll(CODE_SPAN)].map((match) =>
    collapse(match[1]),
  );
  const prose = text.replace(CODE_SPAN, ' ');
  return [
    ...spans.map((span) => `code:${span}`),
    ...(prose.match(ELEMENT) ?? []).map((element) => `element:${element}`),
    ...(prose.match(IDENTIFIER) ?? []).map((id) => `id:${id}`),
    ...(prose.match(NUMBER) ?? []).map((number) => `number:${number}`),
    ...(prose.match(GUARD_WORD) ?? []).map(
      (word) => `word:${word.toLowerCase().replace('’', "'")}`,
    ),
  ].sort();
}

/**
 * @param {string} markdown
 * @returns {string} A canonical JSON form of the spec's contract.
 */
export function specContract(markdown) {
  const normalized = markdown.replace(/\r\n/g, '\n');
  const frontMatter = normalized.match(/^---\n([\s\S]*?)\n---/);
  const body = frontMatter
    ? normalized.slice(frontMatter[0].length)
    : normalized;
  const meta = (frontMatter?.[1] ?? '')
    .split('\n')
    .map(collapse)
    .filter(Boolean)
    .sort();

  const sections = [];
  let current = { heading: '', prose: [], tables: [] };
  let table = null;
  const closeSection = () => {
    sections.push({
      heading: current.heading,
      prose: toTerms(current.prose.join('\n')),
      tables: current.tables,
    });
  };

  for (const line of body.split('\n')) {
    const heading = line.match(/^(#{1,6}) (.+)$/);
    if (heading) {
      closeSection();
      current = {
        heading: `${heading[1]} ${collapse(heading[2])}`,
        prose: [],
        tables: [],
      };
      table = null;
    } else if (isTableLine(line)) {
      if (isDividerLine(line)) continue;
      const cells = toCells(line);
      if (table === null) {
        table = { header: cells, rows: [] };
        current.tables.push(table);
      } else {
        table.rows.push({
          key: cells[0] ?? '',
          cells: cells.length,
          terms: toTerms(cells.slice(1).join('\n')),
        });
      }
    } else {
      table = null;
      current.prose.push(line);
    }
  }
  closeSection();
  return JSON.stringify({ meta, sections });
}

/** @param {string} markdown */
export const specContractHash = (markdown) =>
  createHash('sha256').update(specContract(markdown)).digest('hex');

/**
 * Whether two versions of a spec commit a build to the same thing.
 *
 * @param {string | null} left
 * @param {string | null} right
 */
export const isSameContract = (left, right) =>
  left !== null && right !== null && specContract(left) === specContract(right);
