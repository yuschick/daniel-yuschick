import { labels } from '@portfolio-content/home';
import { EventTicket } from '@portfolio-patterns/EventTicket';
import { RecentEvents } from '@portfolio-patterns/RecentEvents';
import { cx } from '@portfolio-utils/cx';
import Image from 'next/image';

import styles from './SpeakingContent.module.css';
import type { SpeakingContentProps } from './SpeakingContent.types';

/**
 * The stage photo's rendered width at each layout, measured (home-sections
 * D6): the full width until it sits beside "Recently" at about 47rem, then
 * under 45vw, up to 596px once the content column stops growing.
 */
const STAGE_PHOTO_SIZES =
  '(width < 47rem) 100vw, (width < 87.5rem) 45vw, 37.5rem';

/**
 * The Speaking section's content: the next talk's ticket, when one is booked
 * (home-sections D12), then the stage photo beside "Recently", which stack
 * once their container is too narrow for both (home-shell D4). The root is
 * the container; the stack inside it answers to it.
 */
export const SpeakingContent = function SpeakingContent({
  recent,
  recentAction,
  stagePhoto,
  upcoming,
}: SpeakingContentProps) {
  return (
    <div className={styles['speaking-content']}>
      <div className={cx('stack', styles.layout)}>
        {upcoming && (
          <EventTicket appearance={upcoming.appearance} talk={upcoming.talk} />
        )}
        <div className={cx('switcher', styles.media)}>
          <div className={styles.photo}>
            <Image
              alt={stagePhoto.alt}
              className={styles.image}
              loading="lazy"
              placeholder="blur"
              sizes={STAGE_PHOTO_SIZES}
              src={stagePhoto.src}
            />
          </div>
          <RecentEvents
            action={recentAction}
            appearances={recent}
            title={labels.recently}
          />
        </div>
      </div>
    </div>
  );
};
