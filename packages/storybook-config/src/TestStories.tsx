import { DocsContext, Heading, Markdown } from '@storybook/addon-docs/blocks';
import { use } from 'react';
import { components } from 'storybook/internal/components';
import { NAVIGATE_URL } from 'storybook/internal/core-events';

export interface TestStory {
  /** The story's description, from the comment above it. */
  description?: string;
  id: string;
  name: string;
}

export interface TestStoriesProps {
  stories: TestStory[];
}

/**
 * What a docs page's stories prove: every story is a test, and the ones that
 * only test are hidden, so they're listed here, each linked to its canvas.
 */
export const TestStories = function TestStories({ stories }: TestStoriesProps) {
  const { channel } = use(DocsContext);

  return (
    <>
      <Heading>Tests</Heading>
      <components.p>
        Every story on this page is also a test. Each one renders in a real
        browser, fails on any axe violation, and plays its interactions, if it
        has any.
      </components.p>
      {stories.length > 0 && (
        <>
          <components.p>
            Some stories only test, so they stay out of the sidebar and off this
            page. Open one to watch it run in the Interactions panel.
          </components.p>
          <details className="dy-docs-guidance">
            <summary>
              {stories.length === 1
                ? '1 test story'
                : `${String(stories.length)} test stories`}
            </summary>
            <components.table>
              <thead>
                <tr>
                  <th scope="col">Story</th>
                  <th scope="col">What it checks</th>
                </tr>
              </thead>
              <tbody>
                {stories.map((story) => {
                  const path = `?path=/story/${story.id}`;
                  return (
                    <tr key={story.id}>
                      <td>
                        <components.a
                          href={`./${path}`}
                          target="_top"
                          onClick={(event) => {
                            event.preventDefault();
                            channel.emit(NAVIGATE_URL, path);
                          }}
                        >
                          {story.name}
                        </components.a>
                      </td>
                      <td>
                        {story.description ? (
                          <Markdown>{story.description}</Markdown>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </components.table>
          </details>
        </>
      )}
    </>
  );
};
