import { mediaKit } from '@portfolio-content/media-kit';
import { markdownPages } from '@portfolio-markdown/pages';
import { MediaKitIntro } from '@portfolio-patterns/MediaKitIntro';
import { PageMain } from '@portfolio-patterns/PageMain';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  // The page's Markdown twin (D13)
  alternates: { types: { 'text/markdown': '/media-kit.md' } },
  // The registry's title, so the string has one source (D1)
  title: markdownPages['media-kit'].title,
};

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
