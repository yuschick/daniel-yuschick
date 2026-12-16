import {
  Controls,
  Description,
  DocsContext,
  Heading,
  Primary,
  Stories,
  Subtitle,
  Title,
  useOf,
} from '@storybook/addon-docs/blocks';
import { use } from 'react';

import { FigmaGuidance } from './FigmaGuidance';
import { FigmaLink } from './FigmaLink';
import { TestStories } from './TestStories';
import type { TestStory } from './TestStories';

// Narrows a parameter read from Storybook, which types them all as `any`.
function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value ? value : undefined;
}

function readRecord(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null
    ? Object.fromEntries(Object.entries(value))
    : {};
}

/**
 * The Documentation page every component gets: what it is and where it lives
 * in Figma, its main preview, its props and examples, its Figma guidance, and
 * the tests behind it. It's Storybook's own page with a heading over each
 * part, so the table of contents can reach every one.
 */
export const ComponentDocsPage = function ComponentDocsPage() {
  const componentStories = use(DocsContext).componentStories();
  const parameters = readRecord(
    useOf('meta', ['meta']).preparedMeta.parameters,
  );

  const figmaUrl = readString(readRecord(parameters.design).url);
  const figmaGuidance = readString(parameters.figmaGuidance);

  // The examples are the stories a docs page shows, besides the first.
  const hasExamples =
    componentStories.filter((story) => !story.tags.includes('test-only'))
      .length > 1;

  const testStories = componentStories
    .filter((story) => story.tags.includes('test-only'))
    .map((story): TestStory => ({
      description: readString(
        readRecord(readRecord(story.parameters.docs).description).story,
      ),
      id: story.id,
      name: story.name,
    }));

  return (
    <>
      <Title />
      <Subtitle />
      {figmaUrl && <FigmaLink url={figmaUrl} />}
      <Description of="meta" />
      <Primary />
      <Heading>Props</Heading>
      <Controls />
      {hasExamples && <Stories title="Examples" includePrimary={false} />}
      {figmaGuidance && <FigmaGuidance description={figmaGuidance} />}
      <TestStories stories={testStories} />
    </>
  );
};
