import type { MediaKitContent } from '@portfolio-content/media-kit';

/** A section's header fields: SectionHeader's `id`, `title` and `description`. */
export interface MediaKitSection {
  description: string;
  /** The `h2`'s id, which names the section's region (D3). */
  id: string;
  title: string;
}

/** One row of the aside's description list (D12). */
export interface ProfileItem {
  /** Another site's profile; left out, the value is plain text. */
  href?: string;
  /** The `dt`. */
  term: string;
  /** The `dd`, or the link's visible text. */
  value: string;
}

export interface MediaKitIntroProps {
  mediaKit: MediaKitContent;
}
