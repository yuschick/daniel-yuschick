import { articleSlug, blockText, linksIn, loadArticle } from './article.js';

const article = await loadArticle(articleSlug());

console.log(`# ${article.title}`);
console.log(`Published: ${article.date}`);
console.log(`Summary: ${article.summary}`);
for (const point of article.keyPoints ?? []) console.log(`Key point: ${point}`);

for (const [index, block] of article.body.entries()) {
  console.log(`\n[${index}] ${block.kind}`);
  console.log(blockText(block));
  for (const href of linksIn(block)) console.log(`  link: ${href}`);
}
