/*
 * The inputs are the parts of each file the dashboard reads, not the whole
 * contract: @dy/evals' record.js owns that (schemaVersion 1).
 */

/** The tokens one model used in a run. */
export interface ModelTokens {
  cached: number;
  new: number;
  output: number;
}

/** What a run cost, as `session-cost.js` measures it. */
export interface MeasuredUsage {
  /** `null` when a model has no price. */
  listCostUSD: number | null;
  models: Record<string, ModelTokens>;
  seconds: number;
  turns: number;
}

export interface LoggedUsage extends MeasuredUsage {
  skill: string;
  startedAt: string;
}

export interface LoggedGateRun {
  at: string;
  failedGates: string[];
  passed: boolean;
  score?: { rate: number | null } | null;
}

export interface LoggedReviewRound {
  at?: string;
  findings?: { blocking: number; minor: number; questions: number };
  flagged: { id: string; rules: string[]; section: string }[];
  verdict: string;
}

export interface LoggedHookEvent {
  at: string;
  decision: string;
  reason: string;
  tool: string;
}

export interface LoggedBuild {
  component: string;
  denials?: number;
  gateRuns?: LoggedGateRun[];
  hookEvents?: LoggedHookEvent[];
  prompts?: number;
  reviewRounds?: LoggedReviewRound[];
  skill: string;
  startedAt?: string | null;
}

/** A workspace's code score. Figma targets (`design`) have another shape. */
export interface LoggedTarget {
  /** `null` where nothing in the workspace could use a component. */
  adoption: { rate?: number | null } | null;
  conformance: { applicable: number; passed: number; rate: number | null };
  escapeHatches: { total: number };
  medium: string;
  name: string;
}

/** One record of `packages/evals/log`: a pull request, scored as /pr opened it. */
export interface LoggedRecord {
  build?: LoggedBuild | null;
  createdAt: string;
  source: { branch: string };
  targets: LoggedTarget[];
  usage?: LoggedUsage[];
}

/** One file of `packages/evals/runs/patch`. */
export interface PatchRun extends MeasuredUsage {
  gateAttempts: number;
  item: string;
  outcome: string;
  reviewRounds: number;
  reviewVerdicts: string[];
  startedAt: string;
}

/** One entry of `content/article-updates/runs.json`. */
export interface RefreshRun extends MeasuredUsage {
  asOf: string;
  findings?: number;
  isError: boolean;
  kind: string;
  /** The Claude Code session the run took place in. */
  session: string;
  significant?: number;
  slug: string;
}

export interface InvalidLogFile {
  errors: string[];
  file: string;
}

/*
 * The summary: what the build hands the page, small enough to ship.
 */

/** A workspace's score in one pull request. */
export interface WorkspaceScore {
  adoptionRate: number | null;
  conformanceRate: number | null;
  escapeHatches: number;
  rulesApplicable: number;
  rulesPassed: number;
}

export interface PullRequestPoint {
  branch: string;
  loggedAt: string;
  /** The pull request's place in the log, from 1. */
  order: number;
  workspaces: Partial<Record<string, WorkspaceScore>>;
}

export interface RunUsage {
  /** `null` when a model the run used has no price. */
  listCostUSD: number | null;
  seconds: number;
  tokens: number;
  turns: number;
}

export interface RunGate {
  at: string;
  failedGates: string[];
  passed: boolean;
  rate: number | null;
}

export interface RunReview {
  at: string | null;
  findings: string | null;
  flagged: { id: string; rules: string[]; section: string }[];
  /** From 1. */
  round: number;
  verdict: string;
}

export interface RunHookEvent {
  at: string;
  decision: string;
  reason: string;
  tool: string;
}

/** One skill run, from whichever file recorded it. */
export interface SkillRun {
  branch: string | null;
  denials: number | null;
  gateRuns: RunGate[];
  hookEvents: RunHookEvent[];
  id: string;
  /** Whether the run ended short of what it set out to do. */
  isFailure: boolean;
  outcome: string;
  prompts: number | null;
  reviewRounds: RunReview[];
  skill: string;
  startedAt: string;
  subject: string;
  usage: RunUsage | null;
}

export interface Metrics {
  invalidFiles: InvalidLogFile[];
  pullRequests: PullRequestPoint[];
  /** Newest first. */
  runs: SkillRun[];
  workspaces: string[];
}
