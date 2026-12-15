/**
 * List prices in US dollars per million tokens, from Anthropic's model table
 * (2026-11-03). A cache write costs 1.25 times the input price for 5 minutes
 * and twice it for an hour, and a cache read a tenth. Checked against a
 * `claude -p` run, which reports its own cost: these give $0.749 for its $0.75.
 */
export const PRICES = {
  'claude-haiku-5-5': { input: 0.1, output: 0.5 },
  'claude-opus-5-5': { input: 4, output: 20 },
  'claude-sonnet-5-5': { input: 2, output: 10 },
};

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

/** Each model's tokens, from transcript entries. A message is counted once. */
function countTokens(entries) {
  const seen = new Set();
  const models = {};
  for (const { message, type } of entries) {
    if (type !== 'assistant' || !message?.usage || seen.has(message.id))
      continue;
    seen.add(message.id);
    const { usage } = message;
    const total = (models[message.model] ??= {
      cacheHour: 0,
      cacheMinutes: 0,
      cached: 0,
      input: 0,
      output: 0,
      turns: 0,
    });
    const hour = usage.cache_creation?.ephemeral_1h_input_tokens;
    // Claude Code caches for an hour, so an unsplit write counts as one
    total.cacheHour += hour ?? usage.cache_creation_input_tokens ?? 0;
    total.cacheMinutes += usage.cache_creation?.ephemeral_5m_input_tokens ?? 0;
    total.cached += usage.cache_read_input_tokens ?? 0;
    total.input += usage.input_tokens ?? 0;
    total.output += usage.output_tokens ?? 0;
    total.turns += 1;
  }
  return models;
}

/** What tokens cost at list price, or null for a model without a price. */
function priceTokens(model, tokens) {
  const price = PRICES[model];
  if (!price) return null;
  return (
    (tokens.input * price.input +
      tokens.cacheMinutes * price.input * 1.25 +
      tokens.cacheHour * price.input * 2 +
      tokens.cached * price.input * 0.1 +
      tokens.output * price.output) /
    1_000_000
  );
}

/**
 * What an interactive run cost, from its session's transcript and its
 * subagents', between two times. The same fields as an unattended run's.
 *
 * @param {{ end: string, entries: any[], findings: any, session: string, slug: string, start: string }} options
 */
export function summarizeSession({
  end,
  entries,
  findings,
  session,
  slug,
  start,
}) {
  const inRun = entries.filter(
    ({ timestamp }) => timestamp >= start && timestamp <= end,
  );
  const models = countTokens(inRun);
  const costs = Object.entries(models).map(([model, tokens]) =>
    priceTokens(model, tokens),
  );
  return {
    slug,
    kind: 'check',
    asOf: findings.asOf,
    session,
    isError: false,
    isInteractive: true,
    seconds: Math.round((Date.parse(end) - Date.parse(start)) / 1000),
    turns: Object.values(models).reduce((sum, { turns }) => sum + turns, 0),
    listCostUSD: costs.includes(null)
      ? null
      : Number(costs.reduce((sum, cost) => sum + cost, 0).toFixed(4)),
    models: Object.fromEntries(
      Object.entries(models).map(([model, tokens]) => [
        model,
        {
          new: tokens.input + tokens.cacheHour + tokens.cacheMinutes,
          cached: tokens.cached,
          output: tokens.output,
        },
      ]),
    ),
    findings: findings.findings.length,
    significant: findings.findings.filter(
      ({ significance }) => significance === 'significant',
    ).length,
  };
}

/** Adds a run, or replaces the one already logged for its session and article. */
export function addRun(runs, run) {
  return [
    ...runs.filter(
      (earlier) =>
        !(earlier.session === run.session && earlier.slug === run.slug),
    ),
    run,
  ];
}
