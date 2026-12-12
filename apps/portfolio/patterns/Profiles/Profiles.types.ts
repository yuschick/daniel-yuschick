/** One row of the description list: a term over its value (media-kit D12). */
export interface ProfileItem {
  /** Another site's profile; left out, the value is plain text. */
  href?: string;
  /** The `dt`. */
  term: string;
  /** The `dd`, or the link's visible text. */
  value: string;
}

/** Pronouns and profiles: PageAside's header fields and the list's rows. */
export interface ProfilesContent {
  description: string;
  /** The `h2`'s id, which names PageAside's region (speaking D19). */
  id: string;
  items: ProfileItem[];
  title: string;
}

export interface ProfilesProps {
  /** The rows, in order; the content's header goes to PageAside. */
  items: ProfileItem[];
}
