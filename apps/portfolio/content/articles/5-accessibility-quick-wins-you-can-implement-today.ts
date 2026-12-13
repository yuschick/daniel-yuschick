import axeConDevToolsImage from '@portfolio-assets/articles/5-accessibility-quick-wins-you-can-implement-today/axe-con-dev-tools.webp';

import type { ArticleContent } from './article.types';

/** Generated from the old site's `src/articles/5-accessibility-quick-wins-you-can-implement-today.md` (0ab96aa). */
export const fiveAccessibilityQuickWinsYouCanImplementToday = {
  body: [
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Let’s face it: building an AA or AAA-accessible product can be quite daunting. Luckily, having an accessible product isn’t all-or-nothing. Even seemingly small improvements can have nice quality of life benefits for many people.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In that spirit, here are five accessibility quick wins you can implement today.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Quick Win 1: Indicate the Current Page',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'It’s probably safe to assume that a different style is the most common way to communicate the current page of a site or app. However, even if those styles are clear and with great contrast ratios, they’re still only a visual cue.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'So what happens if a person with limited vision cannot see that separation? How will they know what page they’re on?',
        },
      ],
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'Creating an accessible product is to ensure its markup communicates as clearly as its design.',
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Adding ',
        },
        {
          kind: 'code',
          text: 'aria-current="page"',
        },
        {
          kind: 'text',
          text: ' to the active navigation element is one way to ensure markup and design communicate the same information with or without assistive technologies.',
        },
      ],
    },
    {
      code: '<a aria-current="page" href="/">Home</a>',
      kind: 'code',
      language: 'html',
    },
    {
      kind: 'heading',
      level: 3,
      text: '🎉 Bonus',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Use CSS attribute selectors to style the ',
        },
        {
          kind: 'code',
          text: '[aria-current="page"]',
        },
        {
          kind: 'text',
          text: ' element to keep the visual and markup cues linked.',
        },
      ],
    },
    {
      code: `[aria-current='page'] {
    /* Active link styles */
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Quick Win 2: Document Language',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'While some people can visit a website and determine the language or locale of its content, not all people have that luxury. Again, markup must communicate the same information as the visual design — even if that information may seem implied.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Add the ',
        },
        {
          kind: 'code',
          text: 'lang',
        },
        {
          kind: 'text',
          text: ' attribute to the ',
        },
        {
          kind: 'code',
          text: '<html>',
        },
        {
          kind: 'text',
          text: ' tag to communicate not only the document’s language, but its locale. This will help assistive technologies like screen readers understand and communicate the content. Even if the app only supports one language, this can be a nice quality of life improvement for many people.',
        },
      ],
    },
    {
      code: '<html lang="en-US"></html>',
      kind: 'code',
      language: 'html',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'For apps which support multiple languages, the ',
        },
        {
          kind: 'code',
          text: '<html>',
        },
        {
          kind: 'text',
          text: ' element is likely not the only one to need its ',
        },
        {
          kind: 'code',
          text: 'lang',
        },
        {
          kind: 'text',
          text: ' value defined. Use the ',
        },
        {
          kind: 'code',
          text: 'lang',
        },
        {
          kind: 'text',
          text: ' attribute on specific elements whose language differs from the rest of the document, like links within a language toggle menu. In this case, pair the use of ',
        },
        {
          kind: 'code',
          text: 'lang',
        },
        {
          kind: 'text',
          text: ' with ',
        },
        {
          href: 'https://developers.google.com/search/docs/advanced/crawling/localized-versions',
          kind: 'link',
          label: 'the hreflang attribute',
        },
        {
          kind: 'text',
          text: ' to not only communicate the language of the link itself, but also of its destination.',
        },
      ],
    },
    {
      code: `<a lang="fi" hreflang="fi" href="/" title="Suomeksi">
    <bdi>Suomeksi</bdi>
</a>`,
      kind: 'code',
      language: 'html',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Quick Win 3: Use prefers-reduced-motion',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Whether drawing attention to actions or updates, or creating a sense of life and charm, adding motion to an app can really elevate its experience. However, some people may find that experience disorienting.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Windows and MacOS both offer a setting at the OS level for people to greatly reduce the amount of motion when using their systems. The ',
        },
        {
          href: 'https://css-tricks.com/revisiting-prefers-reduced-motion/',
          kind: 'link',
          label: 'prefers-reduced-motion',
        },
        {
          kind: 'text',
          text: ' setting can greatly improve the experience on a computer, but it does not extends beyond the UI of the operating system. So wouldn’t it be nice if our apps could respect that same system setting and provide a more static experience for those who prefer it?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Well, with CSS media queries, they can.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The ',
        },
        {
          kind: 'code',
          text: 'prefers-reduced-motion',
        },
        {
          kind: 'text',
          text: ' media query can be used to greatly reduce or remove all motion from an app whenever the system setting is enabled.',
        },
      ],
    },
    {
      href: 'https://codepen.io/DanielYuschick/pen/zYEgoEp',
      kind: 'embed',
      provider: 'codepen',
      title: 'Reduced motion with prefers-reduced-motion',
    },
    {
      code: `@media (prefers-reduced-motion: reduce) {
    * {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
        scroll-behavior: auto !important;
    }
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The blanket approach shown here prevents all motion, ',
        },
        {
          href: 'https://css-tricks.com/nuking-motion-with-prefers-reduced-motion/',
          kind: 'link',
          label: 'but it can leave little room for nuance',
        },
        {
          kind: 'text',
          text: '. It’d be best to review the needs of those using the product, but consider these other options as well.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'One approach could be to only animate one property at a time in ',
        },
        {
          kind: 'code',
          text: 'prefers-reduced-motion',
        },
        {
          kind: 'text',
          text: ' settings. So consider a ',
        },
        {
          kind: 'code',
          text: '<Modal />',
        },
        {
          kind: 'text',
          text: ' that fades and scales into view with ',
        },
        {
          kind: 'code',
          text: 'opacity',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'transform',
        },
        {
          kind: 'text',
          text: '. In reduced motion environments, only the ',
        },
        {
          kind: 'code',
          text: 'opacity',
        },
        {
          kind: 'text',
          text: ' would transition. The scaling effect would be removed as they are more commonly problematic than fading.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Another option could be to look at the ',
        },
        {
          kind: 'code',
          text: 'prefers-reduced-motion',
        },
        {
          kind: 'text',
          text: ' environment a bit more literally and remove all ',
        },
        {
          kind: 'emphasis',
          text: 'motion',
        },
        {
          kind: 'text',
          text: '. This would do away with our scaling modals, sliding drawers, and bouncing notifications, but would still leave room for color transitions on links and buttons.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Quick Win 4: Indicate Data Sorting State',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'A common theme across all of these tips is to ensure that an app’s visual design and markup communicate the same things. So, when the design uses an arrow to indicate the sort direction of a table column, how can that also be communicated in the markup?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Setting the ',
        },
        {
          kind: 'code',
          text: 'aria-sort',
        },
        {
          kind: 'text',
          text: ' attribute to ',
        },
        {
          kind: 'code',
          text: 'ascending',
        },
        {
          kind: 'text',
          text: ' /',
        },
        {
          kind: 'code',
          text: 'descending',
        },
        {
          kind: 'text',
          text: ' on the header of the actively-sorted column allows the markup to communicate the same content structure as a visual indicator in the UI.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This will help ensure that people using assistive technologies and those who aren’t can understand the content in the same way.',
        },
      ],
    },
    {
      code: `<thead>
    <tr>
        <th>First Name</th>
        <th aria-sort="ascending">Last Name</th>
    </tr>
</thead>`,
      kind: 'code',
      language: 'html',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Quick Win 5: Lazy Loading Lists',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Whether scrolling through an endless stream of tweets or through an impossible-to-decide list of products, the web has fully embraced lazy loading long lists (and alliteration, apparently).',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This is when the ',
        },
        {
          kind: 'code',
          text: 'aria-setsize',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'aria-posinset',
        },
        {
          kind: 'text',
          text: ' attributes become very valuable. While a person’s progression through the list can be communicated visually in many different ways, these attributes are used to communicate that same progression to many assistive technologies.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'As developers, we likely have access to the length of an entire list as well as the index of the current items being displayed. With that, the ',
        },
        {
          kind: 'code',
          text: 'aria-setsize',
        },
        {
          kind: 'text',
          text: ' attribute would define the total length of the list, while the ',
        },
        {
          kind: 'code',
          text: 'aria-posinset',
        },
        {
          kind: 'text',
          text: ' attribute would define an item’s specific position (or index) within that list.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If the total length of the list is not known, then ',
        },
        {
          kind: 'code',
          text: 'aria-setsize',
        },
        {
          kind: 'text',
          text: ' should be set to ',
        },
        {
          kind: 'code',
          text: '-1',
        },
        {
          kind: 'text',
          text: '.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With these attributes, assistive technologies can better interpret a list and a person can better understand their position within it.',
        },
      ],
    },
    {
      code: `<h2 id="top-artists-title">Top Artists of 2021</h2>
<ul role="listbox" aria-labelledby="top-artists-title">
    <li role="option" aria-setsize="20" aria-posinset="5">Bloodbound</li>
    <li role="option" aria-setsize="20" aria-posinset="6">Manimal</li>
    <li role="option" aria-setsize="20" aria-posinset="7">Powerwolf</li>
</ul>`,
      kind: 'code',
      language: 'html',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Take a listen to how these attributes are announced using MacOS VoiceOver.',
        },
      ],
    },
    {
      href: 'https://vimeo.com/672659433',
      kind: 'embed',
      provider: 'vimeo',
      title: 'Aria SetSize Demo',
    },
    {
      kind: 'heading',
      level: 2,
      text: '🎉 Bonus Win: Axe-DevTools Extension',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Implementing those five accessibility quick wins is a great start, but that’s exactly what it is — a start. There’s a sprawling landscape of assistive technologies and sets of abilities a person can posses, and navigating it all alone can feel overwhelming.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Fortunately, there are plenty of tools to help with auditing a product’s accessibility that make the journey much more manageable. My personal favorite — my trusty accessibility compass — is the ',
        },
        {
          href: 'https://www.deque.com/axe/devtools/',
          kind: 'link',
          label: 'Axe-DevTools browser extension',
        },
        {
          kind: 'text',
          text: '.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Running the Axe-DevTools accessibility scanner can return tons of valuable information. Not only will it display all issues and warnings found on the page, but it groups them by approximate severity. It can also highlight the element on the page or in the Elements tab and provide links to learn more about the specific issue.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'However, most importantly, it will offer clear and concise approaches to fix the specific issue.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'An example of an Axe Dev Tools accessibility scan result.',
        },
      ],
    },
    {
      image: {
        alt: 'Preview of Axe-DevTools scan results.',
        src: axeConDevToolsImage,
      },
      kind: 'image',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Wrapping Up',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'A product isn’t made accessible overnight; nor is a product’s accessibility work ever really complete. Like anything else on the web, accessibility evolves and requires maintenance. However, even seemingly small additions can have an impact on a product’s accessibility and a person’s overall experience.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'After stepping into a new codebase, these are often some of the first few things I look into — some “low-hanging fruit” of accessibility, if you will.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Reaching AAA or even AA conformance can feel like scaling an 8,000 meter peak. These steps won’t carry you to the summit, but an expedition is never completed in a single stride.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Resources',
    },
    {
      items: [
        {
          text: [
            {
              href: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-current',
              kind: 'link',
              label: 'Learn more about the aria-current attribute',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/lang',
              kind: 'link',
              label: 'Learn more about the lang attribute',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/rel#attr-alternate',
              kind: 'link',
              label: 'Learn more about the hreflang attribute',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion',
              kind: 'link',
              label: 'Learn more about prefers-reduced-motion',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-sort',
              kind: 'link',
              label: 'Learn more about the aria-sort attribute',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-setsize',
              kind: 'link',
              label: 'Learn more about the aria-setsize attribute',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-posinset',
              kind: 'link',
              label: 'Learn more about the aria-posinset attribute',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://www.deque.com/axe/devtools/',
              kind: 'link',
              label: 'Axe-DevTools browser extension',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://twitter.com/DanielYuschick',
              kind: 'link',
              label: 'Follow @DanielYuschick on Twitter',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: false,
    },
  ],
  date: '2022-02-23',
  keyPoints: [
    'Small attributes, such as lang and aria-current, go a long way.',
    'Motion should respect prefers-reduced-motion.',
    'Sorted tables and partly loaded lists need ARIA to describe their state.',
    'Accessibility isn’t all or nothing, so start with one quick win.',
  ],
  publication: {
    href: 'https://css-tricks.com/5-accessibility-quick-wins-you-can-implement-today/',
    name: 'CSS-Tricks',
  },
  slug: '5-accessibility-quick-wins-you-can-implement-today',
  summary:
    'Practical accessibility improvements for teams daunted by AA and AAA goals.',
  tags: ['accessibility', 'css', 'html'],
  title: '5 Accessibility Quick Wins You Can Implement Today',
} satisfies ArticleContent;
