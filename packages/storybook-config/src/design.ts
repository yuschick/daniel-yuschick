import type { Config } from '@storybook/addon-designs';

/**
 * The design system's Figma file, the same key `.claude/skills/project.json`
 * gives the skills. Every component's node lives in it.
 */
export const FIGMA_FILE_KEY = 'HiDiGLs2OsVWyqnCo7aEjF';

/** The part of a spec's facts file a docs page reads. */
export interface FigmaFacts {
  payload: {
    /** The component's description in Figma: its guidance and notes. */
    description?: string;
    /** The Figma node the facts were read from. */
    source: { id: string };
  };
}

export interface CreateFigmaParametersOptions {
  facts: FigmaFacts;
}

export interface FigmaParameters {
  /** Shown in the Design panel by `@storybook/addon-designs`. */
  design: Config;
  /** Read by the docs page, which renders it as the Figma guidance. */
  figmaGuidance?: string;
}

/**
 * Builds the link to a node of the Figma file. Figma's URLs write a node id's
 * colon as a hyphen. The path segment after the key is the file's name, which
 * Figma ignores, but the Design panel only embeds a URL that has one.
 */
export function createFigmaUrl({ nodeId }: { nodeId: string }): string {
  return `https://www.figma.com/design/${FIGMA_FILE_KEY}/Design-System?node-id=${nodeId.replace(':', '-')}`;
}

/**
 * The parameters that tie a story file to its component in Figma: the Design
 * panel's embed, and the guidance the docs page shows. Spread them into the
 * meta's `parameters`.
 */
export function createFigmaParameters({
  facts,
}: CreateFigmaParametersOptions): FigmaParameters {
  return {
    design: {
      type: 'figma',
      url: createFigmaUrl({ nodeId: facts.payload.source.id }),
    },
    figmaGuidance: facts.payload.description,
  };
}
