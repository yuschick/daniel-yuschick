import officialHeadshot from '@portfolio-assets/daniel-yuschick--official.jpg';

import { authorPages, profiles } from './profiles';
import { site } from './site';

/** Identifies Daniel across the site's pages, so every mention is one person (home-sections D13). */
export const PERSON_ID = `${site.url}/#daniel-yuschick`;

export interface SerializeStructuredDataOptions {
  data: Record<string, unknown>;
}

/**
 * Writes schema.org data as JSON-LD. `<` is escaped, so no text in it can
 * close the `<script>` it's placed in.
 *
 * @returns The JSON text.
 */
export function serializeStructuredData({
  data,
}: SerializeStructuredDataOptions): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    ...data,
  }).replaceAll('<', String.raw`\u003c`);
}

/** Who Daniel is, from facts the site already shows (home-sections D13). */
const person = {
  '@id': PERSON_ID,
  '@type': 'Person',
  address: {
    '@type': 'PostalAddress',
    addressCountry: 'FI',
    addressLocality: 'Helsinki',
  },
  description: site.description,
  image: new URL(officialHeadshot.src, site.url).href,
  jobTitle: site.jobTitle,
  knowsAbout: ['Design systems', 'Web accessibility', 'CSS'],
  name: site.name,
  sameAs: [
    ...profiles.items.flatMap((item) => ('href' in item ? [item.href] : [])),
    ...Object.values(authorPages),
  ],
  url: site.url,
};

/** @returns Home's structured data: Daniel, as a `Person`. */
export function personStructuredData(): string {
  return serializeStructuredData({ data: person });
}

/** @returns About's structured data: a `ProfilePage` about the same `Person`. */
export function profilePageStructuredData(): string {
  return serializeStructuredData({
    data: {
      '@type': 'ProfilePage',
      mainEntity: person,
      url: new URL('/about', site.url).href,
    },
  });
}
