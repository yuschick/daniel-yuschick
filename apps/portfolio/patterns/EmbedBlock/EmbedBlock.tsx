'use client';

import { Link, linkIcon, linkName } from '@portfolio-patterns/Link';
import { cx } from '@portfolio-utils/cx';
import { useEffect, useRef, useState } from 'react';

import { Anchor, Button, Typography } from '@dy/react';

import styles from './EmbedBlock.module.css';
import type { EmbedBlockProps, EmbedProvider } from './EmbedBlock.types';
import { embedUrl } from './embedUrl';

interface ProviderText {
  eyebrow: string;
  load: string;
  note: string;
  open: string;
}

const PROVIDER_TEXT = {
  codepen: {
    eyebrow: 'CodePen demo',
    load: 'Load the demo',
    note: 'Loads from codepen.io only when you ask it to.',
    open: 'Open on CodePen',
  },
  vimeo: {
    eyebrow: 'Vimeo video',
    load: 'Load the video',
    note: 'Loads from vimeo.com only when you ask it to.',
    open: 'Open on Vimeo',
  },
} satisfies Record<EmbedProvider, ProviderText>;

/**
 * A demo hosted on another site. Nothing is requested from there until a
 * reader loads it, and then focus moves into it (article D21). The plain link
 * out is always there, so it works without JavaScript too.
 */
export const EmbedBlock = function EmbedBlock({
  href,
  provider,
  title,
}: EmbedBlockProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const internalIframeRef = useRef<HTMLIFrameElement>(null);
  const text = PROVIDER_TEXT[provider];

  // The button it replaces had focus, which would otherwise be lost (A11Y-07)
  useEffect(() => {
    if (isLoaded) {
      internalIframeRef.current?.focus();
    }
  }, [isLoaded]);

  const linkOut = (
    // In a block, so the link is inline and its padding takes no space
    <div>
      <Anchor
        aria-label={linkName({ context: title, label: text.open })}
        as={Link}
        href={href}
        iconTrailing={linkIcon({ href })}
        intent="subtle"
        variant="inline"
      >
        {text.open}
      </Anchor>
    </div>
  );

  if (isLoaded) {
    return (
      <div className={cx('stack', styles.loaded)}>
        <iframe
          allow="fullscreen"
          className={cx(styles.iframe, styles[`provider-${provider}`])}
          ref={internalIframeRef}
          // eslint-disable-next-line @eslint-react/dom-no-unsafe-iframe-sandbox -- both sites need their scripts and their own storage, and neither shares this site's origin, so they can't reach out of the sandbox; TODO: drop allow-same-origin if their embeds stop needing it
          sandbox="allow-forms allow-popups allow-same-origin allow-scripts"
          src={embedUrl({ href, provider })}
          title={title}
        />
        {linkOut}
      </div>
    );
  }

  return (
    <div className={styles.frame}>
      <div className={cx('stack', styles.card)}>
        <div className={cx('stack', styles.text)}>
          <Typography
            casing="uppercase"
            intent="brand"
            size="s"
            weight="strong"
          >
            {text.eyebrow}
          </Typography>
          <Typography intent="strong" size="l" weight="strong">
            {title}
          </Typography>
          <Typography intent="subtle" size="s">
            {text.note}
          </Typography>
        </div>
        <div className={styles.actions}>
          <Button
            aria-label={linkName({ context: title, label: text.load })}
            intent="strong"
            onClick={() => {
              setIsLoaded(true);
            }}
            size="m"
            type="button"
            variant="outlined"
          >
            {text.load}
          </Button>
          {linkOut}
        </div>
      </div>
    </div>
  );
};
