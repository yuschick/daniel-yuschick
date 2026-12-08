/**
 * The score as plain text: words and numbers only, no color or symbols that
 * carry meaning alone, so it reads the same in a log or a screen reader.
 */

/** @param {number | null} rate */
const percent = (rate) =>
  rate === null ? 'n/a' : `${String(Math.round(rate * 100))}%`;

/**
 * @param {Record<string, number>} counts
 * @returns {string} Such as `color-no-hex ×2, color-named ×1`
 */
const listCounts = (counts) =>
  Object.entries(counts)
    .sort(([, first], [, second]) => second - first)
    .map(([name, count]) => `${name} ×${String(count)}`)
    .join(', ');

/**
 * @param {import('./record.js').DesignTarget} target
 * @returns {string[]}
 */
function renderDesign(target) {
  const { conformance, escapeHatches, adoption } = target;
  const lines = [
    `${target.name} (Figma ${target.file.name}, ${target.roots.map((frame) => frame.id).join(', ')}): ${String(target.nodes)} layers outside system instances`,
    `  Rules met:       ${String(conformance.passed)} of ${String(conformance.applicable)} (${percent(conformance.rate)}), ${String(conformance.violations)} unbound values`,
    `  Escape hatches:  ${String(escapeHatches.total)} (${String(escapeHatches.byKind.detached)} detached, ${String(escapeHatches.byKind.override)} overridden), ${String(escapeHatches.annotated)} annotated`,
    `  Adoption:        ${percent(adoption.rate)} of drawn layers inside system instances (${String(adoption.system)} of ${String(adoption.system + adoption.raw)})`,
  ];
  if (adoption.raw > 0) {
    lines.push(`    Outside: ${listCounts(adoption.rawByElement)}`);
  }
  for (const check of conformance.checks) {
    if (check.violations > 0) {
      lines.push(
        `  Failed ${check.id} (${check.title}): ${listCounts(check.rules)}; for example ${Object.keys(check.files).join(', ')}`,
      );
    }
  }
  for (const hatch of escapeHatches.items) {
    lines.push(
      `  ${hatch.kind === 'detached' ? 'Detached' : `Overrode ${hatch.component ?? ''}`} ${hatch.id}${hatch.fields.length > 0 ? `: ${hatch.fields.join(', ')}` : ''}`,
    );
  }
  return lines;
}

/**
 * @param {import('./record.js').ConformanceRecord} record
 * @returns {string}
 */
export function renderRecord(record) {
  const { source, ruleset } = record;
  const lines = [
    `Conformance: ${source.branch} at ${source.commit.slice(0, 7)}${source.isDirty ? ', with uncommitted changes' : ''}`,
    `Ruleset ${ruleset.hash} (ESLint ${ruleset.tools.eslint}, Stylelint ${ruleset.tools.stylelint})`,
  ];

  for (const target of record.targets) {
    if (target.medium === 'design') {
      lines.push('', ...renderDesign(target));
      continue;
    }
    const { conformance, escapeHatches, adoption } = target;
    lines.push(
      '',
      `${target.name} (${target.paths.join(', ')}): ${String(target.files)} files, ${String(target.lines)} lines`,
      `  Rules met:       ${String(conformance.passed)} of ${String(conformance.applicable)} (${percent(conformance.rate)}), ${String(conformance.violations)} violations`,
      `  Escape hatches:  ${String(escapeHatches.total)}, ${String(escapeHatches.meetingGen01)} meet GEN-01`,
    );
    if (adoption) {
      lines.push(
        `  Adoption:        ${percent(adoption.rate)} (${String(adoption.system)} system, ${String(adoption.raw)} raw)`,
      );
      if (adoption.raw > 0) {
        lines.push(`    Raw: ${listCounts(adoption.rawByElement)}`);
      }
    }
    for (const check of conformance.checks) {
      if (check.violations > 0) {
        lines.push(
          `  Failed ${check.id} (${check.title}): ${listCounts(check.rules)}`,
        );
      }
    }
    if (escapeHatches.total > 0) {
      lines.push(`  Suppressed: ${listCounts(escapeHatches.byRule)}`);
    }
    if (target.unparsed.length > 0) {
      lines.push(`  Couldn't parse: ${target.unparsed.join(', ')}`);
    }
  }

  return `${lines.join('\n')}\n`;
}
