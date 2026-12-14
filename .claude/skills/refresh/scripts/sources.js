import { readFileSync } from 'node:fs';

const { hosts } = JSON.parse(
  readFileSync(new URL('../references/sources.json', import.meta.url), 'utf8'),
);

/** Whether a URL is on the list of primary sources. */
export function isSource(url) {
  if (!URL.canParse(url)) return false;
  const { hostname, port, protocol, username } = new URL(url);
  return (
    protocol === 'https:' &&
    port === '' &&
    username === '' &&
    hosts.some(({ host }) => host === hostname)
  );
}

/** Fetches a page, following redirects only between allowed sources. */
export async function fetchPage(url, hops = 5) {
  if (!isSource(url)) throw new Error(`${url} isn’t an allowed source`);
  const response = await fetch(url, {
    // Some hosts translate a page when a request names no language
    headers: { 'accept-language': 'en-US,en;q=0.9' },
    redirect: 'manual',
    signal: AbortSignal.timeout(30_000),
  });
  const location = response.headers.get('location');
  if (response.status >= 300 && response.status < 400 && location && hops > 0) {
    return fetchPage(new URL(location, url).href, hops - 1);
  }
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.text();
}

const ENTITIES = {
  amp: '&',
  apos: "'",
  gt: '>',
  lt: '<',
  nbsp: ' ',
  quot: '"',
};

/** A page's text: no markup and plain quotes, with its line breaks kept. */
function plainText(html) {
  return html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&#x([0-9a-f]+);/gi, (_match, code) =>
      String.fromCodePoint(Number.parseInt(code, 16)),
    )
    .replace(/&#(\d+);/g, (_match, code) => String.fromCodePoint(Number(code)))
    .replace(/&([a-z]+);/g, (match, name) => ENTITIES[name] ?? match)
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"');
}

/** Text as a reader compares it: no markup, plain quotes, single spaces. */
export function readable(html) {
  return plainText(html).replace(/\s+/g, ' ').trim();
}

/** The same text with a line for each block, so a reviewer can search it. */
export function readableLines(html) {
  const blocks = /<\/?(?:dd|div|dt|h[1-6]|li|p|pre|section|td|tr)\b[^>]*>/gi;
  return plainText(html.replace(/\s+/g, ' ').replace(blocks, '\n'))
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line.length > 0)
    .join('\n');
}

/** Whether a page says a quote. The quote is plain text, so it keeps its tags. */
export function pageSays({ html, quote }) {
  const plain = quote
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
  return readable(html).includes(plain);
}
