import { Fragment } from 'react';

import { CopyButton } from '../CopyButton';
import { ScrollRegion } from '../ScrollRegion';
import { Typography } from '../Typography';
import type { CodeBlockProps } from './CodeBlock.types';
import { getCodeBlockProps } from './getCodeBlockProps';

/**
 * A block of code with its language and a copy button. It shows code the app
 * has already highlighted, as `lines`, and never highlights anything itself.
 *
 * It needs an Announcer above it, because its copy button does, and an
 * `aria-label` that's unique on the page.
 *
 * @example
 * <CodeBlock
 *   aria-label="TSX code 3"
 *   code={code}
 *   languageText="TSX"
 *   lines={highlight(code)}
 * />
 */
export const CodeBlock = function CodeBlock({
  ref: externalRef,
  'aria-label': ariaLabel,
  code,
  languageText,
  // Intentionally `undefined` by default: `code` is shown as plain text (RX-03, D7).
  lines,
  ...htmlAttributes
}: CodeBlockProps) {
  const {
    bodyProps,
    copyButtonProps,
    headerProps,
    keyedLines,
    preProps,
    rootProps,
    scrollRegionProps,
  } = getCodeBlockProps({ ariaLabel, code, htmlAttributes, lines });

  return (
    <figure ref={externalRef} {...rootProps}>
      <div {...headerProps}>
        <Typography as="span" intent="subtle" size="s" weight="strong">
          {languageText}
        </Typography>
        <CopyButton {...copyButtonProps}>Copy</CopyButton>
      </div>
      <div {...bodyProps}>
        <ScrollRegion {...scrollRegionProps}>
          <pre {...preProps}>
            <code>
              {/* No element per line, so a selection copies the code as written (D6). */}
              {keyedLines?.map((line) => (
                <Fragment key={line.key}>
                  {line.key > 0 ? '\n' : null}
                  {line.tokens.map(({ className, key, role, text }) =>
                    role === 'plain' ? (
                      <Fragment key={key}>{text}</Fragment>
                    ) : (
                      <span className={className} key={key}>
                        {text}
                      </span>
                    ),
                  )}
                </Fragment>
              )) ?? code}
            </code>
          </pre>
        </ScrollRegion>
      </div>
    </figure>
  );
};
