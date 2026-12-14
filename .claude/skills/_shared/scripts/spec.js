/**
 * Reads a spec into its front matter and sections, each with its text and table
 * rows. Shared by `/spec`, which writes specs, and `/implement`, which builds them.
 *
 * @param {string} markdown
 */
export function parseSpec(markdown) {
  const frontMatter = markdown.match(/^---\n([\s\S]*?)\n---/);
  // One level of nesting, as a page spec's `figmaNodes:` holds `desktop:` and
  // `mobile:`, read as `figmaNodes.desktop`. The parent keeps its empty value.
  const meta = {};
  let parent = null;
  for (const line of frontMatter ? frontMatter[1].split('\n') : []) {
    const [key, ...value] = line.split(':');
    const isNested = /^\s+\S/.test(line) && parent !== null;
    const name = isNested ? `${parent}.${key.trim()}` : key.trim();
    meta[name] = value.join(':').trim();
    if (!isNested) parent = meta[name] === '' ? name : null;
  }

  const sections = new Map();
  let current = null;
  for (const line of markdown.split('\n')) {
    const heading = line.match(/^## (.+)$/);
    if (heading) {
      current = { text: [], rows: [] };
      sections.set(heading[1], current);
    } else if (current) {
      current.text.push(line);
      if (/^\|/.test(line) && !/^\|\s*:?-/.test(line)) {
        current.rows.push(
          line
            .slice(1, -1)
            .split(/(?<!\\)\|/)
            // An escaped pipe is part of the cell, such as a union in a type.
            .map((cell) =>
              cell.trim().replaceAll('`', '').replaceAll('\\|', '|'),
            ),
        );
      }
    }
  }
  return { meta, sections };
}

/**
 * Whether the spec's component is internal: built for the package's own
 * components, and never exported from it. Its front matter says `internal: true`.
 *
 * @param {Record<string, string>} meta The spec's front matter
 */
export const isInternalSpec = (meta) => meta.internal === 'true';

// A part with its own Figma component, such as Navigation.Item, is listed in the
// front matter as `parts.<name>: <figma node> <facts hash>`.
const PART_KEY = /^parts\.([a-z][a-z0-9-]*)$/;

/**
 * The spec's parts that have their own Figma component, and so their own facts.
 *
 * @param {Record<string, string>} meta The spec's front matter
 * @returns {{ name: string, figmaNode: string, factsHash: string }[]}
 */
export function specParts(meta) {
  return Object.entries(meta).flatMap(([key, value]) => {
    const match = key.match(PART_KEY);
    if (!match) return [];
    const [figmaNode = '', factsHash = ''] = value.split(/\s+/);
    return [{ name: match[1], figmaNode, factsHash }];
  });
}

/**
 * A part's facts file, saved beside the root component's.
 *
 * @param {string} rootFacts The root component's facts file
 * @param {string} part The part's name, as in `parts.<name>`
 */
export const partFactsPath = (rootFacts, part) =>
  rootFacts.replace(/[^/]+\.facts\.json$/, `${part}.facts.json`);

/** The Figma tokens section that holds a part's rows. */
export const partTokensSection = (part) => `Figma tokens: ${part}`;

/**
 * The raw Item cell of each Out of scope row, backticks kept, since `parseSpec`
 * strips them from its rows. A design-only token is one that starts an Item.
 *
 * @param {{ text: string[] } | undefined} section
 * @returns {string[]}
 */
export const outOfScopeItems = (section) =>
  (section?.text ?? [])
    .filter((line) => /^\|/.test(line) && !/^\|\s*:?-/.test(line))
    .map((line) =>
      line
        .slice(1)
        .split(/(?<!\\)\|/)[0]
        .trim(),
    )
    .slice(1);
