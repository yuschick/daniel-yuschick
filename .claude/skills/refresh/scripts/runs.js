/** A `check` is real work. A `comparison` tries a model on a known article. */
export const RUN_KINDS = ['check', 'comparison'];

/**
 * What one unattended run cost and produced, from the result Claude Code
 * prints with `--output-format json`.
 *
 * Tokens stay apart by kind, because they don't cost the same: one read from
 * the cache costs a fraction of a new one, and a long run is mostly those.
 * `listCostUSD` is the price on the API, for comparing runs. A run on a
 * subscription isn't billed for it.
 */
export function summarizeRun({ findings, kind, result, slug }) {
  if (!RUN_KINDS.includes(kind)) throw new Error(`Unknown kind: ${kind}`);
  if (!result.modelUsage || typeof result.duration_ms !== 'number') {
    throw new Error('That isn’t the JSON result of a `claude -p` run.');
  }
  return {
    slug,
    kind,
    asOf: findings.asOf,
    session: result.session_id,
    isError: result.is_error === true,
    seconds: Math.round(result.duration_ms / 1000),
    turns: result.num_turns,
    listCostUSD: Number(result.total_cost_usd.toFixed(4)),
    models: Object.fromEntries(
      Object.entries(result.modelUsage).map(([model, usage]) => [
        model,
        {
          new: usage.inputTokens + usage.cacheCreationInputTokens,
          cached: usage.cacheReadInputTokens,
          output: usage.outputTokens,
        },
      ]),
    ),
    findings: findings.findings.length,
    significant: findings.findings.filter(
      ({ significance }) => significance === 'significant',
    ).length,
  };
}
