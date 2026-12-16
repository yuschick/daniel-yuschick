import { components } from 'storybook/internal/components';

export interface FigmaLinkProps {
  url: string;
}

/**
 * The link from a docs page to its component in Figma. Figma won't load in a
 * frame, so it opens in a new tab, and says so.
 */
export const FigmaLink = function FigmaLink({ url }: FigmaLinkProps) {
  return (
    <components.p>
      <components.a href={url} target="_blank" rel="noreferrer">
        View in Figma
        <span className="dy-docs-visually-hidden"> (opens in a new tab)</span>
      </components.a>
    </components.p>
  );
};
