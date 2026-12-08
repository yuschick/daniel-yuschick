import { parseSpec } from './spec.js';

/*
 ** A page spec, in `<pages.specs>/<page>.md`, says what a page of the app
 ** builds from its Figma frames. It has no facts file: the frames it names are
 ** the visual reference, and the review compares screenshots of the built page
 ** with them. Its numbered items become the review's ledger.
 */

/** The widths every page is built and reviewed at, with the frame each matches. */
export const PAGE_WIDTHS = /** @type {const} */ ([
  { width: 1440, frame: 'desktop' },
  { width: 390, frame: 'mobile' },
]);

const FIGMA_NODE = /^\d+:\d+$/;
const DECISION = /^- \*\*(D\d+)\b/;
const TOP_LEVEL_ITEM = /^(?:- |\d+\. )/;

/**
 * Groups a section's top-level list items with their nested lines, so a
 * multi-line item stays one requirement.
 *
 * @param {string[]} lines
 * @returns {string[]}
 */
function listItems(lines) {
  const items = [];
  let isOpen = false;
  for (const line of lines) {
    if (TOP_LEVEL_ITEM.test(line)) {
      items.push(line.replace(TOP_LEVEL_ITEM, '').trim());
      isOpen = true;
    } else if (isOpen && /^\s+\S/.test(line)) {
      items[items.length - 1] += ` ${line.trim()}`;
    } else if (line.trim() !== '') {
      // A paragraph or table between items belongs to none of them.
      isOpen = false;
    }
  }
  return items;
}

/**
 * The `###` patterns under `## Patterns`, each with its whole entry.
 *
 * @param {{ text: string[] } | undefined} section
 * @returns {{ name: string, text: string }[]}
 */
export function pagePatterns(section) {
  const patterns = [];
  for (const line of section?.text ?? []) {
    const heading = line.match(/^### (.+)$/);
    if (heading) patterns.push({ name: heading[1].trim(), lines: [] });
    else patterns.at(-1)?.lines.push(line);
  }
  return patterns.map(({ name, lines }) => ({
    name,
    text: lines.join(' ').replace(/\s+/g, ' ').trim(),
  }));
}

/**
 * The numbered decisions, `- **D1 · Title.** …`, by ID.
 *
 * @param {{ text: string[] } | undefined} section
 * @returns {{ id: string, text: string }[]}
 */
export function pageDecisions(section) {
  return listItems(section?.text ?? [])
    .map((item) => `- ${item}`)
    .filter((item) => DECISION.test(item))
    .map((item) => ({
      id: item.match(DECISION)?.[1] ?? '',
      text: item.slice(2),
    }));
}

/**
 * Whether a page spec has what a build and its review need. Content stand-ins
 * and token gaps are optional; the frames, the route and the decisions aren't.
 *
 * @param {string} markdown
 * @returns {string[]}
 */
export function checkPageSpec(markdown) {
  const { meta, sections } = parseSpec(markdown);
  const errors = [];
  if (!meta.page)
    errors.push('The page spec has no `page` in its front matter.');
  if (!meta.route?.startsWith('/')) {
    errors.push(
      'The page spec needs a `route` in its front matter, such as `route: /`, so the build can capture it.',
    );
  }
  for (const { frame, width } of PAGE_WIDTHS) {
    if (!FIGMA_NODE.test(meta[`figmaNodes.${frame}`] ?? '')) {
      errors.push(
        `The page spec needs \`figmaNodes.${frame}\`, the ${width} frame's node ID, in its front matter.`,
      );
    }
  }
  if (pageDecisions(sections.get('Decisions')).length === 0) {
    errors.push('The page spec has no numbered decisions (`- **D1 · …**`).');
  }
  if (pagePatterns(sections.get('Patterns')).length === 0) {
    errors.push('The page spec has no `###` patterns under `## Patterns`.');
  }
  if (listItems(sections.get('Done when')?.text ?? []).length === 0) {
    errors.push('The page spec has no `## Done when` list.');
  }
  const openQuestions = sections.get('Open questions')?.text.join('\n').trim();
  if (openQuestions !== undefined && openQuestions !== 'None.') {
    errors.push('The page spec has open questions.');
  }
  return errors;
}

/**
 * Numbers everything a page spec requires, so a review can't skip a row and a
 * script can prove it didn't. The `V` rows compare the built page with each
 * frame. A difference the approver accepted is listed in the spec's
 * `## Accepted differences`, so a cold reviewer doesn't raise it again.
 *
 * @param {{ sections: Map<string, { text: string[], rows: string[][] }> }} spec
 * @returns {{ id: string, section: string, requirement: string }[]}
 */
export function buildPageLedger({ sections }) {
  const accepted = sections.has('Accepted differences')
    ? ", apart from the spec's Accepted differences"
    : '';
  return [
    ...pageDecisions(sections.get('Decisions')).map(({ id, text }) => ({
      id,
      section: 'Decisions',
      requirement: text,
    })),
    ...pagePatterns(sections.get('Patterns')).map(({ name, text }, index) => ({
      id: `PT${index + 1}`,
      section: `Patterns: ${name}`,
      requirement: text,
    })),
    ...listItems(sections.get('Token gaps')?.text ?? []).map((item, index) => ({
      id: `TG${index + 1}`,
      section: 'Token gaps',
      requirement: item,
    })),
    ...listItems(sections.get('Done when')?.text ?? []).map((item, index) => ({
      id: `DW${index + 1}`,
      section: 'Done when',
      requirement: item,
    })),
    ...PAGE_WIDTHS.map(({ width, frame }, index) => ({
      id: `V${index + 1}`,
      section: 'Visual parity',
      requirement: `At ${width}, the built page's tiles (page-${width}-*.png) match the Figma ${frame} frame's (figma-${width}-*.png): the same sections in the same order, with the same layout, alignment, spacing, sizes, colours and imagery, within the content's natural reflow${accepted}.`,
    })),
  ];
}
