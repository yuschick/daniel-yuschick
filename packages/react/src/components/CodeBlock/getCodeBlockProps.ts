import { mergeProps } from '@package-internal/utils/mergeProps';

import styles from './CodeBlock.module.css';
import type {
  GetCodeBlockPropsOptions,
  GetCodeBlockPropsReturn,
} from './CodeBlock.types';

/**
 * Holds the names, the classes, the keys of the highlighted code and the prop
 * merging for a CodeBlock (RX-09), which isn't exported from `index.ts`. It's a
 * plain function, not a hook, because it calls no React hook.
 *
 * @param options - The name, the code, its highlighted lines and the consumer's remaining attributes.
 * @returns The finished props for each part, and the lines ready to render.
 */
export function getCodeBlockProps({
  ariaLabel,
  code,
  htmlAttributes,
  lines,
}: GetCodeBlockPropsOptions): GetCodeBlockPropsReturn {
  const keyedLines = lines?.map((line, index) => {
    let offset = 0;

    const tokens = line.map(({ role, text }) => {
      const key = offset;
      offset += text.length;
      return { className: styles[`role-${role}`], key, role, text };
    });

    // An empty token draws nothing, and has the same key as the next one.
    return { key: index, tokens: tokens.filter(({ text }) => text !== '') };
  });

  const internalProps = {
    'aria-label': ariaLabel,
    className: styles['code-block'],
  } satisfies React.ComponentPropsWithoutRef<'figure'>;

  const mergedProps = mergeProps(internalProps, htmlAttributes);

  return {
    bodyProps: { className: styles.body },
    copyButtonProps: {
      'aria-label': `Copy: ${ariaLabel}`,
      copiedAriaLabel: `Copied: ${ariaLabel}`,
      text: code,
      variant: 'ghost',
    },
    headerProps: { className: styles.header },
    keyedLines,
    // Code reads left to right on any page, as it's written (D12).
    preProps: { className: styles.pre, dir: 'ltr', translate: 'no' },
    rootProps: mergedProps,
    scrollRegionProps: { 'aria-label': ariaLabel },
  };
}
