import {
  Controls,
  Description,
  DocsContext,
  Heading,
  Primary,
  Stories,
  Subtitle,
  Title,
} from '@storybook/addon-docs/blocks';
import { use } from 'react';

/**
 * The Documentation page every component gets: what it is, its main preview,
 * its props and its examples. It's Storybook's own page with a heading over
 * each part, so the table of contents can reach the props table.
 */
export const ComponentDocsPage = function ComponentDocsPage() {
  // The examples are the stories a docs page shows, besides the first.
  const docsStories = use(DocsContext)
    .componentStories()
    .filter((story) => !story.tags.includes('test-only'));
  const hasExamples = docsStories.length > 1;

  return (
    <>
      <Title />
      <Subtitle />
      <Description of="meta" />
      <Primary />
      <Heading>Props</Heading>
      <Controls />
      {hasExamples && <Stories title="Examples" includePrimary={false} />}
    </>
  );
};
