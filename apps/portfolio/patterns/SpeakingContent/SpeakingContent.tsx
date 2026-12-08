import { EventTicket } from '@portfolio-patterns/EventTicket';
import { RecentEvents } from '@portfolio-patterns/RecentEvents';
import { cx } from '@portfolio-utils/cx';
import Image from 'next/image';

import styles from './SpeakingContent.module.css';
import type { SpeakingContentProps } from './SpeakingContent.types';

/** The stage photo's rendered width at each layout (home-sections D6). */
const STAGE_PHOTO_SIZES = '(width < 48rem) 100vw, 50vw';

/**
 * The Speaking section's content: the next talk's ticket, when one is booked
 * (home-sections D12), then the stage photo beside "Recently", which stack
 * once their container is too narrow for both (home-shell D4).
 */
export const SpeakingContent = function SpeakingContent({
  recent,
  recentAction,
  stagePhoto,
  upcoming,
}: SpeakingContentProps) {
  // The photo's own ratio, for its frame once it's stacked: it follows the file, so a new photo needs no CSS change.
  const photoStyle: React.CSSProperties &
    Record<'--speaking-content-photo-aspect-ratio-intrinsic', string> = {
    '--speaking-content-photo-aspect-ratio-intrinsic': `${String(stagePhoto.src.width)} / ${String(stagePhoto.src.height)}`,
  };

  return (
    <div className={cx('stack', styles['speaking-content'])}>
      {upcoming && (
        <EventTicket appearance={upcoming.appearance} talk={upcoming.talk} />
      )}
      <div className={cx('switcher', styles.media)}>
        <div className={styles.photo} style={photoStyle}>
          <Image
            alt={stagePhoto.alt}
            className={styles.image}
            fill
            loading="lazy"
            placeholder="blur"
            sizes={STAGE_PHOTO_SIZES}
            src={stagePhoto.src}
          />
        </div>
        <RecentEvents action={recentAction} appearances={recent} />
      </div>
    </div>
  );
};
