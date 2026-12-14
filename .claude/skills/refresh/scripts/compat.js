import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

/** The browsers a support claim is about. The rest follow one of these. */
const BROWSERS = ['chrome', 'edge', 'firefox', 'safari', 'safari_ios'];

const data = JSON.parse(
  readFileSync(
    createRequire(import.meta.url).resolve('@mdn/browser-compat-data'),
    'utf8',
  ),
);

export const compatVersion = data.__meta.version;

/** @param {string} key A dotted path, such as `css.types.color.color-mix`. */
export function compatEntry(key) {
  return key.split('.').reduce((node, part) => node?.[part], data)?.__compat;
}

/** Keys holding a term, so a claim can name the exact feature it means. */
export function findKeys(term) {
  const keys = [];
  const walk = (node, parts) => {
    for (const [name, child] of Object.entries(node)) {
      if (name.startsWith('__')) continue;
      const next = [...parts, name];
      if (child.__compat && name.toLowerCase().includes(term)) {
        keys.push(next.join('.'));
      }
      walk(child, next);
    }
  };
  const { browsers: _browsers, ...features } = data;
  walk(features, []);
  return keys;
}

/** The support that counts: released, unprefixed and not behind a flag. */
function support(statement, browser) {
  const usable = [statement]
    .flat()
    .find(
      (entry) =>
        entry &&
        typeof entry.version_added === 'string' &&
        entry.version_added !== 'preview' &&
        !entry.version_removed &&
        !entry.flags &&
        !entry.prefix &&
        !entry.alternative_name,
    );
  if (!usable) return null;
  const version = usable.version_added;
  const release = data.browsers[browser].releases[version.replace('≤', '')];
  return {
    version,
    released: release?.release_date ?? null,
    // BCD lists planned versions too, so a version isn't proof of a release
    status: release?.status ?? 'unknown',
    partial: usable.partial_implementation === true,
  };
}

/** One feature's current support, and when it last changed. */
export function compatSummary(key) {
  const entry = compatEntry(key);
  if (!entry) return null;
  const browsers = Object.fromEntries(
    BROWSERS.map((browser) => [
      browser,
      support(entry.support[browser], browser),
    ]),
  );
  const shipped = Object.values(browsers).filter(
    (item) => item && ['current', 'esr', 'retired'].includes(item.status),
  );
  const isEverywhere =
    shipped.length === BROWSERS.length &&
    shipped.every(({ partial }) => !partial);
  return {
    key,
    browsers,
    status: entry.status,
    isEverywhere,
    everywhereSince: isEverywhere
      ? shipped
          .map(({ released }) => released)
          .sort()
          .at(-1)
      : null,
    mdn: entry.mdn_url ?? null,
    spec: entry.spec_url ?? null,
  };
}
