import { existsSync } from 'node:fs';
import { registerHooks, stripTypeScriptTypes } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { project } from '../../_shared/scripts/project.js';

const ASSET = /\.(?:avif|gif|jpe?g|png|svg|webp)$/;

// An article is TypeScript that imports its images. Node strips the types, and
// each image resolves to its own path, since only the text matters here.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (!ASSET.test(specifier)) return nextResolve(specifier, context);
    return {
      shortCircuit: true,
      url: `data:text/javascript,export default ${encodeURIComponent(JSON.stringify(specifier))}`,
    };
  },
});

/** The slug given as `--article <slug>`, checked against the scope. */
export function articleSlug(argv = process.argv.slice(2)) {
  const slug = argv[argv.indexOf('--article') + 1];
  if (!argv.includes('--article') || !/^[a-z0-9-]+$/.test(slug ?? '')) {
    throw new Error('Name one article: --article <slug>');
  }
  if (project.articles.outOfScope.includes(slug)) {
    throw new Error(`${slug} is out of scope (project.json: articles).`);
  }
  return slug;
}

/** Where an article's ledger and findings live. */
export function ledgerPath(slug, file) {
  return path.join(project.articles.ledgers, slug, file);
}

/** Where an article's review keeps its prompt, its pages and its report. */
export function reviewFolder(slug) {
  return path.resolve('node_modules/.cache/skills/refresh', slug);
}

/** @returns {Promise<any>} The article's content, as its file exports it. */
export async function loadArticle(slug) {
  const file = path.resolve(project.articles.content, `${slug}.ts`);
  if (!existsSync(file)) throw new Error(`No article at ${file}`);
  return findArticle(await import(pathToFileURL(file).href), slug);
}

function findArticle(module, slug) {
  const article = Object.values(module).find((value) => value?.slug === slug);
  if (!article) throw new Error(`No article named ${slug} is exported.`);
  return article;
}

/** @returns {Promise<any>} An article from its file's text, as git has it. */
export async function parseArticle(source, slug) {
  const code = encodeURIComponent(stripTypeScriptTypes(source));
  return findArticle(await import(`data:text/javascript,${code}`), slug);
}

/**
 * The blocks the author wrote, without the notes added since. A claim's block
 * is an index of these, so an update never moves it.
 */
export function originalBody({ body }) {
  return body.filter(({ kind }) => kind !== 'note');
}

/** A run of text as a reader reads it. */
export const inlineText = (text) =>
  text.map((run) => (run.kind === 'link' ? run.label : run.text)).join('');

const listLines = ({ items }) =>
  items.flatMap(({ children, text }) => [
    inlineText(text),
    ...(children ? listLines(children) : []),
  ]);

/** Everything a reader can read in one block, as plain text. */
export function blockText(block) {
  switch (block.kind) {
    case 'code':
      return block.code;
    case 'divider':
      return '';
    case 'embed':
      return block.title;
    case 'heading':
      return block.text;
    case 'image':
      return [block.image]
        .flat()
        .flatMap(({ alt, caption }) => [alt, caption ?? []].flat())
        .join('\n');
    case 'list':
      return listLines(block).join('\n');
    case 'paragraph':
      return inlineText(block.text);
    case 'quote':
      return block.paragraphs.map(inlineText).join('\n');
    case 'table':
      return [block.head, ...block.rows]
        .map((row) => row.map(inlineText).join(' | '))
        .join('\n');
    case 'video':
      return [block.caption, block.description].join('\n');
    default:
      throw new Error(`Unknown block: ${block.kind}`);
  }
}

/** Every link in a value, wherever it's nested. */
export function linksIn(value) {
  if (value === null || typeof value !== 'object') return [];
  return [
    ...(typeof value.href === 'string' ? [value.href] : []),
    ...Object.values(value).flatMap(linksIn),
  ];
}
