import { isDeepStrictEqual } from 'node:util';

import { inlineText, linksIn, originalBody } from './article.js';

const FIXED_FIELDS = [
  'date',
  'publication',
  'relatedTalk',
  'slug',
  'tags',
  'title',
];
const FIRST_PERSON = /\b(?:I|I['’]\w+|me|my|we|we['’]\w+|our|us)\b/;

const changeIdsOf = ({ updates = [] }) =>
  updates.flatMap(({ changes }) => changes.map(({ id }) => id));

/** Whether a finding's changes were on the page before this update. */
const isPublished = ({ changeIds = [] }, before) =>
  changeIds.length > 0 &&
  changeIds.every((id) => changeIdsOf(before).includes(id));

/**
 * Splits the findings into those this update must show and those it leaves
 * out: the approver's decision wins, then the cold review's verdict.
 */
export function sortFindings({ before, findings }) {
  const fresh = findings.filter((finding) => !isPublished(finding, before));
  const isShown = ({ decision, review }) =>
    decision ? decision.verdict !== 'rejected' : review?.verdict === 'upheld';
  return {
    leftOut: fresh.filter((finding) => !isShown(finding)),
    shown: fresh.filter(isShown),
  };
}

/** The updates an article gained, newest first. */
export function newUpdates({ after, before }) {
  const { updates = [] } = after;
  return updates.slice(0, updates.length - (before.updates ?? []).length);
}

/** The body with its links' targets blanked, the one thing that may change. */
const withoutLinks = (article) =>
  JSON.parse(
    JSON.stringify(originalBody(article), (key, value) =>
      key === 'href' ? '' : value,
    ),
  );

/** Everything replaced in place: link targets, the summary and key points. */
export function findReplacements({ after, before }) {
  const text = (article) => [
    ...linksIn(originalBody(article)),
    article.summary,
    ...(article.keyPoints ?? []),
  ];
  const now = text(after);
  return text(before)
    .map((from, index) => ({ from, to: now[index] }))
    .filter(({ from, to }) => from !== to);
}

/**
 * Each note, with the index of the original block it stands before and
 * whether that block is a heading, which would put it in the section above.
 */
function placedNotes({ body }) {
  let index = 0;
  return body.flatMap((block, position) => {
    if (block.kind === 'note') {
      const next = body.slice(position + 1).find(({ kind }) => kind !== 'note');
      return [
        { ...block, before: index, isAboveHeading: next?.kind === 'heading' },
      ];
    }
    index += 1;
    return [];
  });
}

/** The index of the heading each original block sits under, or -1 before the first. */
function sectionsOf(blocks) {
  let section = -1;
  return blocks.map((block, index) => {
    if (block.kind === 'heading') section = index;
    return section;
  });
}

const isSame = (one, other) => one.from === other.from && one.to === other.to;

/** @returns {string[]} What the update did to the author's own text, if anything. */
export function checkOriginal({ after, before }) {
  const errors = FIXED_FIELDS.filter(
    (field) => !isDeepStrictEqual(after[field], before[field]),
  ).map((field) => `The article’s ${field} changed.`);
  const [old, now] = [withoutLinks(before), withoutLinks(after)];
  if (old.length !== now.length) {
    errors.push(
      `The body had ${old.length} blocks, and now has ${now.length}.`,
    );
  } else {
    errors.push(
      ...old.flatMap((block, index) =>
        isDeepStrictEqual(block, now[index])
          ? []
          : [`Block ${index}: the original text changed.`],
      ),
    );
  }
  if (before.keyPoints?.length !== after.keyPoints?.length) {
    errors.push('The TL;DR has a different number of points.');
  }
  const history = (after.updates ?? []).slice(
    newUpdates({ after, before }).length,
  );
  if (!isDeepStrictEqual(history, before.updates ?? [])) {
    errors.push('An earlier update changed.');
  }
  const places = placedNotes(after).map((note) => note.before);
  for (const note of placedNotes(before)) {
    if (!places.includes(note.before)) {
      errors.push(`The note before block ${note.before} is gone.`);
    }
  }
  return errors;
}

/** @returns {string[]} What's wrong with one change of the new update. */
function checkChange({ change, findings }) {
  const { id, sources, text, title } = change;
  const reasons = findings.filter(({ changeIds = [] }) =>
    changeIds.includes(id),
  );
  if (reasons.length === 0) return [`${id}: no finding to show has it.`];
  const allowed = reasons.flatMap((finding) =>
    finding.sources.flatMap(({ url }) => url ?? []),
  );
  return [
    ...(sources.length === 0 ? [`${id}: has no source.`] : []),
    ...sources
      .filter(({ href }) => !allowed.includes(href))
      .map(({ href }) => `${id}: ${href} isn’t its finding’s source.`),
    ...(FIRST_PERSON.test([title, ...text.map(inlineText)].join('\n'))
      ? [`${id}: speaks in the first person (article D32).`]
      : []),
  ];
}

/** @returns {string[]} What's wrong with where the notes are. */
function checkNotes({ after, claims, shown }) {
  const notes = placedNotes(after);
  const errors = [
    ...notes
      .filter((note, index) => notes[index + 1]?.before === note.before)
      .map((note) => `Block ${note.before} has two notes (article D30).`),
    ...notes
      .filter((note) => note.isAboveHeading)
      .map(
        (note) =>
          `${note.changeId}: the note is above the heading at block ${note.before}, so it ends the section before. Put it after the heading.`,
      ),
  ];
  const blocks = originalBody(after);
  const sections = sectionsOf(blocks);
  const notedSections = new Set(notes.map((note) => sections[note.before]));
  for (const { id, terms = [] } of shown) {
    const outdated = new Set(
      blocks.flatMap((block, index) =>
        block.kind === 'code' && terms.some((term) => block.code.includes(term))
          ? [sections[index]]
          : [],
      ),
    );
    for (const section of outdated) {
      if (!notedSections.has(section)) {
        const name =
          section === -1 ? 'the introduction' : `“${blocks[section].text}”`;
        errors.push(
          `${id}: ${name} has code with ${terms.join(' or ')}, and no note.`,
        );
      }
    }
  }
  for (const { changeIds = [], claims: claimIds, id } of shown) {
    // A link is corrected in place, so it needs no note
    const blocks = claims
      .filter(
        ({ block, id: claimId, kind }) =>
          claimIds.includes(claimId) &&
          typeof block === 'number' &&
          kind !== 'link',
      )
      .map(({ block }) => block);
    const first = Math.min(...blocks);
    if (
      blocks.length > 0 &&
      !notes.some(
        (note) => changeIds.includes(note.changeId) && note.before <= first,
      )
    ) {
      errors.push(
        `${id}: no note comes before block ${first}, where it starts.`,
      );
    }
  }
  return errors;
}

/**
 * A finding that lists the summary or a key point says it's out of date, so
 * the update must correct it (article D31).
 *
 * @returns {string[]} The lines still to correct.
 */
function checkTldr({ before, claims, replacements, shown }) {
  const outdated = claims.filter(({ id }) =>
    shown.some((finding) => finding.claims.includes(id)),
  );
  return [before.summary, ...(before.keyPoints ?? [])]
    .filter((line, index) =>
      outdated.some(
        ({ block, quote }) =>
          block === (index === 0 ? 'summary' : 'keyPoints') &&
          line.includes(quote),
      ),
    )
    .filter((line) => !replacements.some(({ from }) => from === line))
    .map((line) => `Still out of date: “${line}”`);
}

/**
 * Compares an updated article with the one on the default branch: the
 * author's text is the same, and the update says what the findings do.
 *
 * @param {{ after: any, before: any, claims: any[], findings: any[], today: string }} options
 * @returns {string[]}
 */
export function checkUpdate({ after, before, claims, findings, today }) {
  const errors = checkOriginal({ after, before });
  const { shown } = sortFindings({ before, findings });
  const updates = newUpdates({ after, before });
  const replacements = findReplacements({ after, before });

  if (shown.length === 0) {
    if (!isDeepStrictEqual(after, before)) {
      errors.push('No finding is to be shown, but the article changed.');
    }
    return errors;
  }
  if (updates.length !== 1) {
    return [...errors, `Expected one new update, and found ${updates.length}.`];
  }

  const [{ changes, date, isSignificant, summary }] = updates;
  const previous = before.updates?.[0]?.date ?? before.date;
  if (date > today || date <= previous) {
    errors.push(
      `The update’s date, ${date}, isn’t after ${previous} and by ${today}.`,
    );
  }
  if (
    isSignificant !==
    shown.some((finding) => finding.significance === 'significant')
  ) {
    errors.push('isSignificant doesn’t match the findings (article D34).');
  }
  if (
    FIRST_PERSON.test([summary, ...replacements.map(({ to }) => to)].join('\n'))
  ) {
    errors.push('The update’s summary or TL;DR speaks in the first person.');
  }

  const ids = changes.map(({ id }) => id);
  for (const { changeIds = [], id } of shown) {
    if (changeIds.length === 0) errors.push(`${id}: has no change.`);
    for (const changeId of changeIds) {
      if (!ids.includes(changeId)) {
        errors.push(`${id}: the update has no change ${changeId}.`);
      }
    }
  }
  errors.push(
    ...changes.flatMap((change) => checkChange({ change, findings: shown })),
    ...checkNotes({ after, claims, shown }),
    ...checkTldr({ before, claims, replacements, shown }),
  );

  const logged = changes.flatMap(({ replaced }) => replaced ?? []);
  for (const replacement of replacements) {
    if (!logged.some((entry) => isSame(entry, replacement))) {
      errors.push(
        `Replaced, but not logged: “${replacement.from}” (article D31).`,
      );
    }
  }
  for (const entry of logged) {
    if (!replacements.some((replacement) => isSame(entry, replacement))) {
      errors.push(`Logged, but not replaced: “${entry.from}”.`);
    }
  }
  return errors;
}
