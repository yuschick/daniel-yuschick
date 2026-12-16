import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import type { Plugin } from 'vite';

import { readRecords } from '@dy/evals/log';

import type { PatchRun, RefreshRun } from '../src/ai/metrics/metrics.types.ts';
import { summarizeMetrics } from '../src/ai/metrics/summarizeMetrics.ts';

const MODULE_ID = 'virtual:dy-metrics';
const RESOLVED_MODULE_ID = `\0${MODULE_ID}`;

const repositoryRoot = fileURLToPath(new URL('../../../', import.meta.url));
const logDirectory = path.join(repositoryRoot, 'packages/evals/log');
const patchRunsDirectory = path.join(
  repositoryRoot,
  'packages/evals/runs/patch',
);
const refreshRunsFile = path.join(
  repositoryRoot,
  'content/article-updates/runs.json',
);
const sources = [logDirectory, patchRunsDirectory, refreshRunsFile];

function isSource(file: string) {
  return sources.some(
    (source) => file === source || file.startsWith(`${source}${path.sep}`),
  );
}

async function readJson<T>(file: string): Promise<T> {
  const parsed: unknown = JSON.parse(await readFile(file, 'utf8'));
  // The repo's own scripts write these files and own their shape, and nothing
  // narrows unknown to it short of restating every field.
  return parsed as T;
}

async function readPatchRuns() {
  const names = (await readdir(patchRunsDirectory)).filter((name) =>
    name.endsWith('.json'),
  );
  return Promise.all(
    names.map((name) =>
      readJson<PatchRun>(path.join(patchRunsDirectory, name)),
    ),
  );
}

/**
 * Serves `virtual:dy-metrics`: the conformance log and every skill run,
 * summarized in Node when the docs build, so the Metrics page ships a summary
 * rather than megabytes of records.
 */
export function metricsPlugin(): Plugin {
  return {
    name: 'dy-metrics',
    // Rebuild the summary in dev when a run or record lands. Vite treats any
    // path given to `addWatchFile` as an import of the module, and a folder
    // can't be resolved as one, so the dev server watches the sources itself.
    configureServer(server) {
      const { hot, moduleGraph } = server.environments.client;
      server.watcher.add(sources);
      const refresh = (file: string) => {
        const metricsModule = moduleGraph.getModuleById(RESOLVED_MODULE_ID);
        if (!isSource(file) || !metricsModule) {
          return;
        }
        moduleGraph.invalidateModule(metricsModule);
        hot.send({ type: 'full-reload' });
      };
      server.watcher.on('add', refresh);
      server.watcher.on('change', refresh);
      server.watcher.on('unlink', refresh);
    },
    resolveId(id) {
      return id === MODULE_ID ? RESOLVED_MODULE_ID : undefined;
    },
    async load(id) {
      if (id !== RESOLVED_MODULE_ID) {
        return undefined;
      }
      const [{ invalid, records }, patchRuns, refreshRuns] = await Promise.all([
        readRecords(logDirectory),
        readPatchRuns(),
        readJson<RefreshRun[]>(refreshRunsFile),
      ]);
      const metrics = summarizeMetrics({
        invalidFiles: invalid,
        patchRuns,
        records,
        refreshRuns,
      });
      return `export const metrics = ${JSON.stringify(metrics)};`;
    },
  };
}
