import { mediaKit } from '@portfolio-content/media-kit';
import { MediaKitIntro } from '@portfolio-patterns/MediaKitIntro';
import { PageMain } from '@portfolio-patterns/PageMain';
import { pageMetadata } from '@portfolio-utils/pageMetadata';

export const metadata = pageMetadata({ slug: 'media-kit' });

/**
 * Media kit: headshots, bios and the logo mark to download or copy, with
 * Daniel's pronouns and profiles (media-kit, The page).
 */
export default function MediaKit() {
  return (
    <PageMain>
      <MediaKitIntro mediaKit={mediaKit} />
    </PageMain>
  );
}
