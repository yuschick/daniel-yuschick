import { Heading } from '@storybook/addon-docs/blocks';
import { components } from 'storybook/internal/components';

import { parseFigmaGuidance } from './parseFigmaGuidance';
import type { FigmaGuidanceBlock } from './parseFigmaGuidance';

export interface FigmaGuidanceProps {
  /** The component's description in Figma. */
  description: string;
}

function renderBlock(block: FigmaGuidanceBlock, index: number) {
  if (block.kind === 'list') {
    return (
      <components.ul key={index}>
        {block.items.map((item) => (
          <components.li key={item}>{item}</components.li>
        ))}
      </components.ul>
    );
  }
  return <components.p key={index}>{block.text}</components.p>;
}

/**
 * The guidance written on the component in Figma, the same text the spec and
 * the build were made from. The summary leads, and each labelled section
 * folds away, so the page stays short.
 */
export const FigmaGuidance = function FigmaGuidance({
  description,
}: FigmaGuidanceProps) {
  const sections = parseFigmaGuidance({ description });

  return (
    <>
      <Heading>Figma guidance</Heading>
      {sections.map((section) =>
        section.label ? (
          <details className="dy-docs-guidance" key={section.label}>
            <summary>{section.label}</summary>
            {section.blocks.map(renderBlock)}
          </details>
        ) : (
          section.blocks.map(renderBlock)
        ),
      )}
    </>
  );
};
