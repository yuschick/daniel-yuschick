import { fetchPage, readable } from './sources.js';

const [url, term = ''] = process.argv.slice(2);
const AROUND = 400;

const text = readable(await fetchPage(url));
let from = text.toLowerCase().indexOf(term.toLowerCase());
let shown = 0;
if (from === -1) console.log(`${url} doesn’t mention ${term}.`);
while (from !== -1 && shown < 12) {
  const end = from + AROUND;
  console.log(`… ${text.slice(Math.max(0, from - AROUND / 2), end)} …\n`);
  shown += 1;
  from = term ? text.toLowerCase().indexOf(term.toLowerCase(), end) : -1;
}
