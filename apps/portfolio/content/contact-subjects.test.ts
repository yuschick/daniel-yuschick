import { describe, expect, it } from 'vitest';

import { accessibility } from './accessibility';
import { articlePage } from './article-page';
import { contactHref, isContactSubject } from './contact-subjects';
import { hero, sections } from './home';
import { CONTACT_HREF, site } from './site';
import { speaking } from './speaking';
import { writing } from './writing';

describe('isContactSubject', () => {
  it.each(['speaking', 'writing', 'press', 'work', 'accessibility', 'other'])(
    'accepts %s',
    (value) => {
      expect(isContactSubject(value)).toBe(true);
    },
  );

  it.each([
    { name: 'a missing value', value: undefined },
    { name: 'an empty value', value: '' },
    { name: 'an unknown value', value: 'unknown' },
    { name: 'an inherited key', value: 'toString' },
    { name: 'a repeated value', value: ['speaking', 'work'] },
  ])('turns away $name (D6)', ({ value }) => {
    expect(isContactSubject(value)).toBe(false);
  });
});

describe('contactHref', () => {
  it('links to the form with its subject chosen (D8)', () => {
    expect(contactHref({ subject: 'press' })).toBe('/contact?subject=press');
  });
});

describe('contact links (D8)', () => {
  it('send a link with no subject to the plain form', () => {
    const footerLink = site.footer.links.find(
      ({ label }) => label === 'Contact',
    );

    expect(CONTACT_HREF).toBe('/contact');
    expect(site.cta.href).toBe('/contact');
    expect(footerLink?.href).toBe('/contact');
    expect(hero.actions[0].href).toBe('/contact');
  });

  it('send every other link to the form with its subject', () => {
    const routes = sections['lets-work-together'].routes.map(
      ({ actions }) => actions[0].href,
    );
    const accessibilityLink = accessibility.body
      .flat()
      .find(
        (segment) => segment.kind === 'link' && segment.label === 'email me',
      );

    expect(hero.actions[1].href).toBe('/contact?subject=speaking');
    expect(speaking.invite.href).toBe('/contact?subject=speaking');
    expect(sections.speaking.action.href).toBe('/contact?subject=speaking');
    expect(writing.intro.cta.href).toBe('/contact?subject=writing');
    expect(sections['latest-writing'].action.href).toBe(
      '/contact?subject=writing',
    );
    expect(articlePage.commission.action.href).toBe('/contact?subject=writing');
    expect(routes).toEqual([
      '/contact?subject=work',
      '/contact?subject=speaking',
      '/contact?subject=writing',
    ]);
    expect(accessibilityLink).toMatchObject({
      href: '/contact?subject=accessibility',
    });
  });
});
