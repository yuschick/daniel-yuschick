import type {
  InvalidLogFile,
  LoggedBuild,
  LoggedRecord,
  LoggedTarget,
  LoggedUsage,
  MeasuredUsage,
  Metrics,
  PatchRun,
  PullRequestPoint,
  RefreshRun,
  RunReview,
  RunUsage,
  SkillRun,
  WorkspaceScore,
} from './metrics.types';

export interface SummarizeMetricsOptions {
  invalidFiles: InvalidLogFile[];
  patchRuns: PatchRun[];
  /** Oldest first, as `readRecords` returns them. */
  records: LoggedRecord[];
  refreshRuns: RefreshRun[];
}

/** The skill each branch prefix belongs to, for records with no build. */
const SKILL_BY_BRANCH_PREFIX: Partial<Record<string, string>> = {
  icons: 'sync-icons',
  implement: 'implement',
  retro: 'retro',
  spec: 'spec',
  tidy: 'tidy',
  tokens: 'sync-tokens',
};

/** The library first, then the apps that use it. */
const WORKSPACE_ORDER = ['react', 'portfolio', 'docs'];

function countTokens({ models }: Pick<MeasuredUsage, 'models'>) {
  return Object.values(models).reduce(
    (total, model) => total + model.new + model.cached + model.output,
    0,
  );
}

function toRunUsage(usage: MeasuredUsage): RunUsage {
  return {
    listCostUSD: usage.listCostUSD,
    seconds: usage.seconds,
    tokens: countTokens(usage),
    turns: usage.turns,
  };
}

/** A skill can run more than once on a branch; its usage is the sum. */
function sumUsage(usages: LoggedUsage[]): RunUsage | null {
  if (usages.length === 0) {
    return null;
  }
  return usages.map(toRunUsage).reduce((total, usage) => ({
    listCostUSD:
      total.listCostUSD === null || usage.listCostUSD === null
        ? null
        : total.listCostUSD + usage.listCostUSD,
    seconds: total.seconds + usage.seconds,
    tokens: total.tokens + usage.tokens,
    turns: total.turns + usage.turns,
  }));
}

function toWorkspaceScore(target: LoggedTarget): WorkspaceScore {
  return {
    adoptionRate: target.adoption?.rate ?? null,
    conformanceRate: target.conformance.rate,
    escapeHatches: target.escapeHatches.total,
    rulesApplicable: target.conformance.applicable,
    rulesPassed: target.conformance.passed,
  };
}

function toReviews(build: LoggedBuild): RunReview[] {
  return (build.reviewRounds ?? []).map((round, index) => ({
    at: round.at ?? null,
    findings: round.findings
      ? `${String(round.findings.blocking)} blocking, ${String(round.findings.questions)} questions, ${String(round.findings.minor)} minor`
      : null,
    flagged: round.flagged,
    round: index + 1,
    verdict: round.verdict,
  }));
}

function describeReviewOutcome(reviews: RunReview[]) {
  const lastReview = reviews.at(-1);
  if (lastReview === undefined) {
    return { isFailure: false, outcome: 'Merged, with no review recorded' };
  }
  if (lastReview.verdict === 'PASS') {
    return {
      isFailure: false,
      outcome:
        reviews.length === 1
          ? 'Passed review in round 1'
          : `Passed review in round ${String(reviews.length)}`,
    };
  }
  return {
    isFailure: true,
    outcome: `Merged after a ${lastReview.verdict} in round ${String(reviews.length)}`,
  };
}

function toBuildRun({
  build,
  record,
}: {
  build: LoggedBuild;
  record: LoggedRecord;
}): SkillRun {
  const reviewRounds = toReviews(build);
  return {
    ...describeReviewOutcome(reviewRounds),
    branch: record.source.branch,
    denials: build.denials ?? null,
    gateRuns: (build.gateRuns ?? []).map((gateRun) => ({
      at: gateRun.at,
      failedGates: gateRun.failedGates,
      passed: gateRun.passed,
      rate: gateRun.score?.rate ?? null,
    })),
    hookEvents: build.hookEvents ?? [],
    id: `${record.createdAt}-${build.skill}`,
    prompts: build.prompts ?? null,
    reviewRounds,
    skill: build.skill,
    startedAt: build.startedAt ?? record.createdAt,
    subject: build.component,
    usage: sumUsage(
      (record.usage ?? []).filter((usage) => usage.skill === build.skill),
    ),
  };
}

/** A pull request a skill opened that recorded nothing but its scores. */
function toLoggedRun({
  record,
  skill,
}: {
  record: LoggedRecord;
  skill: string;
}): SkillRun {
  const [, ...subject] = record.source.branch.split('/');
  return {
    branch: record.source.branch,
    denials: null,
    gateRuns: [],
    hookEvents: [],
    id: `${record.createdAt}-${skill}`,
    isFailure: false,
    outcome: 'Merged',
    prompts: null,
    reviewRounds: [],
    skill,
    startedAt: record.createdAt,
    subject: subject.join('/'),
    usage: sumUsage(
      (record.usage ?? []).filter((usage) => usage.skill === skill),
    ),
  };
}

/** Skills measured on a branch that belongs to another skill, such as /review. */
function toUsageRuns({
  ownSkill,
  record,
}: {
  ownSkill: string | undefined;
  record: LoggedRecord;
}) {
  const others = (record.usage ?? []).filter(
    (usage) => usage.skill !== ownSkill,
  );
  return others.map((usage): SkillRun => ({
    branch: record.source.branch,
    denials: null,
    gateRuns: [],
    hookEvents: [],
    id: `${usage.startedAt}-${usage.skill}`,
    isFailure: false,
    outcome: 'Finished',
    prompts: null,
    reviewRounds: [],
    skill: usage.skill,
    startedAt: usage.startedAt,
    subject: record.source.branch.split('/').slice(1).join('/'),
    usage: toRunUsage(usage),
  }));
}

function toRecordRuns(record: LoggedRecord): SkillRun[] {
  const prefix = record.source.branch.split('/')[0] ?? '';
  const branchSkill = SKILL_BY_BRANCH_PREFIX[prefix];
  if (record.build) {
    return [
      toBuildRun({ build: record.build, record }),
      ...toUsageRuns({ ownSkill: record.build.skill, record }),
    ];
  }
  if (branchSkill !== undefined) {
    return [
      toLoggedRun({ record, skill: branchSkill }),
      ...toUsageRuns({ ownSkill: branchSkill, record }),
    ];
  }
  return toUsageRuns({ ownSkill: undefined, record });
}

function toPatchRun(run: PatchRun): SkillRun {
  const isFixed = run.outcome === 'fixed';
  return {
    branch: null,
    denials: null,
    gateRuns: [],
    hookEvents: [],
    id: `${run.startedAt}-patch-${run.item}`,
    isFailure: !isFixed,
    outcome: isFixed
      ? `Fixed, gates passed on attempt ${String(run.gateAttempts)}`
      : `Ended ${run.outcome}`,
    prompts: null,
    reviewRounds: run.reviewVerdicts.map((verdict, index) => ({
      at: null,
      findings: null,
      flagged: [],
      round: index + 1,
      verdict,
    })),
    skill: 'patch',
    startedAt: run.startedAt,
    subject: run.item,
    usage: toRunUsage(run),
  };
}

function toRefreshRun(run: RefreshRun): SkillRun {
  const findings =
    run.findings === undefined
      ? 'No findings recorded'
      : `${String(run.findings)} ${run.findings === 1 ? 'finding' : 'findings'}, ${String(run.significant ?? 0)} significant`;
  return {
    branch: null,
    denials: null,
    gateRuns: [],
    hookEvents: [],
    id: `${run.asOf}-refresh-${run.session}`,
    isFailure: run.isError,
    outcome: run.isError ? 'Ended in an error' : findings,
    prompts: null,
    reviewRounds: [],
    skill: 'refresh',
    startedAt: run.asOf,
    subject: run.slug,
    usage: toRunUsage(run),
  };
}

/** The workspaces scored. Figma frames are scored too, with another shape. */
function codeTargets(record: LoggedRecord) {
  return record.targets.filter((target) => target.medium === 'code');
}

function orderWorkspaces(names: string[]) {
  return [...names].sort((first, second) => {
    const firstIndex = WORKSPACE_ORDER.indexOf(first);
    const secondIndex = WORKSPACE_ORDER.indexOf(second);
    return (
      (firstIndex === -1 ? WORKSPACE_ORDER.length : firstIndex) -
      (secondIndex === -1 ? WORKSPACE_ORDER.length : secondIndex)
    );
  });
}

/**
 * Turns the conformance log and the run files into what the Metrics page
 * charts. It runs at build time, so the page ships the summary, not the log.
 */
export function summarizeMetrics({
  invalidFiles,
  patchRuns,
  records,
  refreshRuns,
}: SummarizeMetricsOptions): Metrics {
  const pullRequests = records.map((record, index): PullRequestPoint => ({
    branch: record.source.branch,
    loggedAt: record.createdAt,
    order: index + 1,
    workspaces: Object.fromEntries(
      codeTargets(record).map((target) => [
        target.name,
        toWorkspaceScore(target),
      ]),
    ),
  }));

  // The workspaces the scorer measures now, not every one it ever has.
  const latestRecord = records.at(-1);
  const latestTargets = latestRecord ? codeTargets(latestRecord) : [];

  const runs = [
    ...records.flatMap(toRecordRuns),
    ...patchRuns.map(toPatchRun),
    ...refreshRuns.map(toRefreshRun),
  ].sort((first, second) => second.startedAt.localeCompare(first.startedAt));

  return {
    invalidFiles,
    pullRequests,
    runs,
    workspaces: orderWorkspaces(latestTargets.map((target) => target.name)),
  };
}
