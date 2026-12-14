import {
  articleSlug,
  blockText,
  inlineText,
  linksIn,
  loadArticle,
} from './article.js';

const article = await loadArticle(articleSlug());

console.log(`# ${article.title}`);
console.log(`Published: ${article.date}`);
console.log(`Summary: ${article.summary}`);
for (const point of article.keyPoints ?? []) console.log(`Key point: ${point}`);

const changes = (article.updates ?? []).flatMap((update) => update.changes);
let index = 0;
for (const block of article.body) {
  if (block.kind === 'note') {
    const { id, text } = changes.find((change) => change.id === block.changeId);
    console.log(`\n[note ${id}]\n${text.map(inlineText).join('\n')}`);
    continue;
  }
  console.log(`\n[${index}] ${block.kind}`);
  console.log(blockText(block));
  for (const href of linksIn(block)) console.log(`  link: ${href}`);
  index += 1;
}
