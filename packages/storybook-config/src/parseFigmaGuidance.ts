export type FigmaGuidanceBlock =
  { items: string[]; kind: 'list' } | { kind: 'paragraph'; text: string };

export interface FigmaGuidanceSection {
  blocks: FigmaGuidanceBlock[];
  /** The section's label, in sentence case. The summary has none. */
  label?: string;
}

export interface ParseFigmaGuidanceOptions {
  /** A component's description in Figma, as its facts file holds it. */
  description: string;
}

// Figma's API escapes a few characters in descriptions.
const ENTITIES = new Map([
  ['&#39;', "'"],
  ['&amp;', '&'],
  ['&gt;', '>'],
  ['&lt;', '<'],
  ['&quot;', '"'],
]);

// A section starts with a label in capitals, optionally with a note, then a
// colon: `USAGE — INTENT (meaning): …`.
const LABELLED_LINE =
  /^(?<name>[A-Z][A-Z —&-]*[A-Z])(?<note> \([^():]*\))?: (?<body>.*)$/u;

// A label whose note holds a colon reads as the label and a body that opens
// with the note: `LAYOUT (Figma only: width is NOT a prop). …`.
const LABEL_BEFORE_NOTE = /^(?<name>[A-Z][A-Z —&-]*[A-Z]) (?<body>\(.*)$/u;

// Words that keep their case when a label drops its capitals.
const KEPT_WORDS = new Map([
  ['ARIA', 'ARIA'],
  ['CSS', 'CSS'],
  ['FIGMA', 'Figma'],
  ['HTML', 'HTML'],
]);

function decodeEntities(text: string): string {
  return text.replace(
    /&(?:#39|amp|gt|lt|quot);/gu,
    (entity) => ENTITIES.get(entity) ?? entity,
  );
}

// Labels are written in capitals in Figma. The page shows them in sentence
// case, because some screen readers spell out words in capitals (A11Y-15).
function toSentenceCase(name: string): string {
  return name
    .split(' ')
    .map((word, index) => {
      const keptWord = KEPT_WORDS.get(word);
      if (keptWord) {
        return keptWord;
      }
      const lowercaseWord = word.toLowerCase();
      return index === 0
        ? lowercaseWord.charAt(0).toUpperCase() + lowercaseWord.slice(1)
        : lowercaseWord;
    })
    .join(' ');
}

function readLabel(line: string): { body: string; label: string } | undefined {
  const groups =
    LABELLED_LINE.exec(line)?.groups ?? LABEL_BEFORE_NOTE.exec(line)?.groups;
  if (!groups?.name || groups.body === undefined) {
    return undefined;
  }
  return {
    body: groups.body,
    label: `${toSentenceCase(groups.name)}${groups.note ?? ''}`,
  };
}

function addLine({
  line,
  section,
}: {
  line: string;
  section: FigmaGuidanceSection;
}): void {
  const lastBlock = section.blocks.at(-1);
  if (line.startsWith('- ')) {
    const item = line.slice(2);
    if (lastBlock?.kind === 'list') {
      lastBlock.items.push(item);
    } else {
      section.blocks.push({ items: [item], kind: 'list' });
    }
    return;
  }
  section.blocks.push({ kind: 'paragraph', text: line });
}

/**
 * Splits a component's Figma description into its sections: the summary it
 * opens with, then one section per label. Lines without a label belong to the
 * section above them, and lines starting with a hyphen make a list.
 */
export function parseFigmaGuidance({
  description,
}: ParseFigmaGuidanceOptions): FigmaGuidanceSection[] {
  const sections: FigmaGuidanceSection[] = [{ blocks: [] }];

  for (const rawLine of decodeEntities(description).split('\n')) {
    const line = rawLine.trim();
    if (!line) {
      continue;
    }
    const labelledLine = readLabel(line);
    if (labelledLine) {
      const section: FigmaGuidanceSection = {
        blocks: [],
        label: labelledLine.label,
      };
      addLine({ line: labelledLine.body, section });
      sections.push(section);
      continue;
    }
    const currentSection = sections.at(-1);
    if (currentSection) {
      addLine({ line, section: currentSection });
    }
  }

  return sections.filter((section) => section.blocks.length > 0);
}
