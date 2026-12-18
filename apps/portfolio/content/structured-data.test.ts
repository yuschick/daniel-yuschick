import { describe, expect, it } from 'vitest';

import { about } from './about';
import { articleStructuredData } from './article-page';
import { getArticle } from './articles';
import { profiles } from './profiles';
import { site } from './site';
import {
  PERSON_ID,
  personStructuredData,
  profilePageStructuredData,
  serializeStructuredData,
} from './structured-data';

interface PersonData {
  image: string;
  sameAs: string[];
}

const person = JSON.parse(personStructuredData()) as PersonData;

describe('personStructuredData', () => {
  it('says who Daniel is (home-sections D13)', () => {
    expect(person).toMatchObject({
      '@context': 'https://schema.org',
      '@id': PERSON_ID,
      '@type': 'Person',
      jobTitle: site.jobTitle,
      name: site.name,
      url: site.url,
    });
    expect(person.image).toMatch(/^https:\/\//);
  });

  it('links only to profiles the site shows', () => {
    const shown = [...profiles.items, ...about.bio.flat()].flatMap((item) =>
      'href' in item ? [item.href] : [],
    );

    expect(person.sameAs).toHaveLength(5);
    expect(shown).toEqual(expect.arrayContaining(person.sameAs));
  });
});

describe('profilePageStructuredData', () => {
  it('is about the same person (about D18)', () => {
    expect(JSON.parse(profilePageStructuredData())).toMatchObject({
      '@type': 'ProfilePage',
      mainEntity: { '@id': PERSON_ID, sameAs: person.sameAs },
      url: `${site.url}/about`,
    });
  });
});

describe('articleStructuredData author', () => {
  it('is the same person', () => {
    const article = getArticle({ slug: 'keys-to-an-accessibility-mindset' });

    expect(JSON.parse(articleStructuredData({ article }))).toMatchObject({
      author: { '@id': PERSON_ID, name: site.name },
    });
  });
});

describe('serializeStructuredData', () => {
  it("can't close its script element", () => {
    const data = { name: '</script><script>alert(1)' };
    const json = serializeStructuredData({ data });

    expect(json).not.toContain('<');
    expect(JSON.parse(json)).toMatchObject(data);
  });
});
