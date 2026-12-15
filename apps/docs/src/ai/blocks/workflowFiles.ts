/// <reference types="vite/client" />

// The skills and agents, read as text when the docs build, so a page's facts
// come from the files the agents themselves run and can't drift from them.
const SKILL_FILES = import.meta.glob<string>(
  '../../../../../.claude/skills/*/SKILL.md',
  { eager: true, import: 'default', query: '?raw' },
);

const AGENT_FILES = import.meta.glob<string>(
  '../../../../../.claude/agents/*.md',
  { eager: true, import: 'default', query: '?raw' },
);

const REPOSITORY_URL = 'https://github.com/yuschick/daniel-yuschick/blob/main';

export type WorkflowKind = 'agent' | 'skill';

/** The front matter of a skill's `SKILL.md` or an agent's definition. */
export interface WorkflowFile {
  /** What the skill takes, such as `<figma-url>`. Skills only. */
  argumentHint?: string;
  description: string;
  /** How hard the model thinks, when the file sets it. */
  effort?: string;
  /** The model the file pins, when it pins one. */
  model?: string;
  name: string;
  /** The file on GitHub. */
  sourceUrl: string;
  /** The tools an agent can use. Agents only. */
  tools?: string;
}

export interface ReadWorkflowFileOptions {
  kind: WorkflowKind;
  name: string;
}

// Reads the top-level `key: value` lines of the front matter, which is all a
// page needs. Nested settings, such as hooks, are skipped.
function readFrontMatter(source: string): Map<string, string> {
  const fields = new Map<string, string>();
  const [, frontMatter = ''] = source.split(/^---$/mu);
  for (const line of frontMatter.split('\n')) {
    const field = /^(?<key>[a-z-]+): (?<value>.+)$/u.exec(line)?.groups;
    if (field?.key && field.value) {
      fields.set(field.key, field.value.replace(/^'(?<inner>.*)'$/u, '$1'));
    }
  }
  return fields;
}

/** Reads a skill's or an agent's front matter, by its name. */
export function readWorkflowFile({
  kind,
  name,
}: ReadWorkflowFileOptions): WorkflowFile {
  const sourcePath =
    kind === 'skill'
      ? `.claude/skills/${name}/SKILL.md`
      : `.claude/agents/${name}.md`;
  const files = kind === 'skill' ? SKILL_FILES : AGENT_FILES;
  const source = files[`../../../../../${sourcePath}`];
  if (source === undefined) {
    throw new Error(`No ${kind} named ${name} in .claude.`);
  }
  const fields = readFrontMatter(source);
  return {
    argumentHint: fields.get('argument-hint') || undefined,
    description: fields.get('description') ?? '',
    effort: fields.get('effort'),
    model: fields.get('model'),
    name,
    sourceUrl: `${REPOSITORY_URL}/${sourcePath}`,
    tools: fields.get('tools'),
  };
}
