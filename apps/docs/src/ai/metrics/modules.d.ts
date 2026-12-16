/*
 * @dy/evals is plain JavaScript typed with JSDoc, which this project's
 * TypeScript doesn't read, so the part the docs use is declared here.
 */
declare module '@dy/evals/log' {
  export function readRecords(directory: string): Promise<{
    invalid: import('./metrics.types').InvalidLogFile[];
    records: import('./metrics.types').LoggedRecord[];
  }>;
}

/** Built by `.storybook/metricsPlugin.ts` from the log and the run files. */
declare module 'virtual:dy-metrics' {
  export const metrics: import('./metrics.types').Metrics;
}
