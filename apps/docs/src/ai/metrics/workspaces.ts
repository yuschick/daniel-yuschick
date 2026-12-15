const WORKSPACE_LABELS: Partial<Record<string, string>> = {
  docs: 'Docs',
  portfolio: 'Portfolio',
  react: '@dy/react',
};

/** `@dy/react`, or the scorer's own name for a workspace this page doesn't know. */
export function toWorkspaceLabel(workspace: string) {
  return WORKSPACE_LABELS[workspace] ?? workspace;
}
