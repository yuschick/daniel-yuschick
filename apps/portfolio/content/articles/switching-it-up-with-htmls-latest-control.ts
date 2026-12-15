import image1AccessibilitySettingsSwitchControlImage from '@portfolio-assets/articles/switching-it-up-with-htmls-latest-control/1-accessibility-settings-switch-control.png';

import type { ArticleContent } from './article.types';

/** Generated from the original on Smashing Magazine. */
export const switchingItUpWithHtmlsLatestControl = {
  body: [
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The web is no stranger to taking HTML elements and transforming them to look, act, and feel like something completely different. A common example of this is the switch, or toggle, component. We would hide a checkbox beneath several layers of styles, define the ARIA role as “switch,” and then ship. However, this approach posed certain usability issues around indeterminate states and always felt rather icky. After all, as the saying goes, ',
        },
        {
          kind: 'emphasis',
          text: 'the best ARIA is no ARIA',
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
          text: 'Well, there is new hope for a native HTML switch to catch on.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Safari Technology Preview (TP) 185 and Safari 17.4 released with an under-the-radar feature, a ',
        },
        {
          href: 'https://webkit.org/blog/15054/an-html-switch-control/',
          kind: 'link',
          label: 'native HTML switch control',
        },
        {
          kind: 'text',
          text: '. It evolves from ',
        },
        {
          href: 'https://www.wufoo.com/guides/custom-radio-buttons-and-checkboxes/',
          kind: 'link',
          label: 'the hidden-checkbox approach',
        },
        {
          kind: 'text',
          text: ' and aims to make the accessibility and usability of the control more consistent.',
        },
      ],
    },
    {
      code: `<!-- This will render a native checkbox -->
<input type="checkbox" />

<!-- Add the \`switch\` attribute to render a switch element -->
<input type="checkbox" switch />
<input type="checkbox" checked switch />`,
      kind: 'code',
      language: 'html',
    },
    {
      href: 'https://codepen.io/smashingmag/pen/QWREJPR',
      kind: 'embed',
      provider: 'codepen',
      title: 'Safari Switch Control - Basic [forked]',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: 'Note:',
        },
        {
          kind: 'text',
          text: ' ',
        },
        {
          kind: 'emphasis',
          text: 'According to the WebKit blog, we can use @supports(::thumb) to check for browser support. That said, ::thumb is an experimental feature that requires the “::thumb and ::track pseudo-elements” features flag enabled in Safari. Otherwise, you may see a false positive where the support notice is displayed in the demo.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The default styles in Safari, unsurprisingly, feel like an iOS switch. Luckily, in addition to the new ',
        },
        {
          kind: 'code',
          text: 'switch',
        },
        {
          kind: 'text',
          text: ' attribute, we are also treated to new pseudo-elements for styling our switch to be the prettiest switch on the web.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Styling It Up With Pseudo Elements',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Along with the rollout of the ',
        },
        {
          kind: 'code',
          text: 'switch',
        },
        {
          kind: 'text',
          text: ' attribute comes support for the new ',
        },
        {
          kind: 'code',
          text: '::thumb',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: '::track',
        },
        {
          kind: 'text',
          text: ' pseudo-elements. We can use these pseudo-elements not only to style our but also to conditionally check support in CSS. But let’s not get ahead of ourselves, one thing at a time.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Styling.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The switch control by default supports the ',
        },
        {
          href: 'https://css-tricks.com/almanac/properties/a/accent-color/',
          kind: 'link',
          label: 'accent-color',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          href: 'https://css-tricks.com/almanac/properties/c/color-scheme/',
          kind: 'link',
          label: 'color-scheme',
        },
        {
          kind: 'text',
          text: ' properties. This already gives us good theming support that is sort of out of the box. But we can gain full control over the switch by styling its pseudo-elements.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Base Input Styles',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'You must add ',
        },
        {
          kind: 'code',
          text: 'appearance: none',
        },
        {
          kind: 'text',
          text: ' to the switch before styling.',
        },
      ],
    },
    {
      code: `input[type="checkbox"][switch] {
  appearance: none;
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With the appearance removed, we can now style out control as far as our imagination takes us. Of course, with great power comes great responsibility. By removing the appearance, we are also responsible for positioning the parts for the on and off states.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The styles we apply to the base input can be treated as the ',
        },
        {
          kind: 'strong',
          text: 'container styles',
        },
        {
          kind: 'text',
          text: ' for the pseudo-elements. But be cautious, as styles applied here will likely become the fallback styles in unsupported environments.',
        },
      ],
    },
    {
      code: `input[type="checkbox"][switch] {
  /* Required to override and style the switch */
  appearance: none;

  display: inline-grid;
  position: relative;
  background-color: var(--color-aux-400);
  block-size: 2rem;
  inline-size: 4rem;
  border-radius: var(--border-radius-pill);
  transition: background 0.25s ease;
  padding-inline: var(--spacing-1x);
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Adding more flexibility to the mix, styling the control itself allows us access to its own ',
        },
        {
          kind: 'code',
          text: '::after',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: '::before',
        },
        {
          kind: 'text',
          text: ' pseudo-elements as well.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'The ::thumb Pseudo Element',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The new ',
        },
        {
          kind: 'code',
          text: '::thumb',
        },
        {
          kind: 'text',
          text: ' pseudo-element allows us to style the handle of the switch. This is generally the element a person interacts with when toggling the control. A circular thumb may be the most common, but our styles are not limited there. But again, let’s focus on one thing at a time.',
        },
      ],
    },
    {
      code: `input[type="checkbox"][switch] {
  appearance: none;
  display: inline-grid;
  position: relative;
  background-color: var(--demo-color-aux-400);
  block-size: 2rem;
  inline-size: 4rem;
  border-radius: var(--demo-border-radius-pill);
  transition: background 0.25s ease;
  padding-inline: 0.25rem;
  
  /* Style the thumb */
  &::thumb {
    block-size: 1.5rem;
    inline-size: 1.5rem;
    border-radius: var(--border-radius-circle);
    background: var(--color-aux-600);
    transition: translate 0.25s ease;
  }
  
  /* Define styles for the 'on' state of the switch */
  &:checked {
    background: var(--color-blue-400);
  }
  
  &:checked::thumb {
    /* We are responsible for moving the thumb between states */
    translate: 2rem 0;
  }
}`,
      kind: 'code',
      language: 'css',
    },
    {
      href: 'https://codepen.io/smashingmag/pen/JjqKegN',
      kind: 'embed',
      provider: 'codepen',
      title: 'Safari Switch Control - Styling [forked]',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This demo experiments with applying transitions and animations to the ',
        },
        {
          kind: 'code',
          text: '::thumb',
        },
        {
          kind: 'text',
          text: ' element. Because applying ',
        },
        {
          kind: 'code',
          text: 'appearance: none',
        },
        {
          kind: 'text',
          text: ' makes us responsible for positioning the thumb for its different states, we also have the freedom to transition between these states however we’d like.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'The ::track Pseudo Element',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'While similar to styling the control itself, the ',
        },
        {
          kind: 'code',
          text: '::track',
        },
        {
          kind: 'text',
          text: ' pseudo-element can serve as the background track along which the thumb moves. Of course, in classic web fashion, this track doesn’t ',
        },
        {
          kind: 'emphasis',
          text: 'have',
        },
        {
          kind: 'text',
          text: ' to be styled as such, and this extra element can be creatively used in other ways.',
        },
      ],
    },
    {
      href: 'https://codepen.io/smashingmag/pen/OJYXaKa',
      kind: 'embed',
      provider: 'codepen',
      title: 'Safari Switch Control - Styling 2 [forked]',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Granted, these examples are rather basic. But the hope is that the potential is visible in the immense styling control we now have for this control. Of course, all this styling is wonderful, but first, we should check for support before putting all of our eggs into one proverbial basket.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Detecting It Up For Switch Support',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'As with all cool new things, there come less-than-cool considerations. In this case, the ',
        },
        {
          kind: 'code',
          text: 'switch',
        },
        {
          kind: 'text',
          text: ' attribute is supported only by Safari. If it catches on, we will see this element make its way into other major browsers, but until then, we need to detect if we can render the switch before committing to it.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Detecting With CSS',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'We can use CSS to detect support for the ',
        },
        {
          kind: 'code',
          text: 'switch',
        },
        {
          kind: 'text',
          text: ' attribute, but not as directly as I’d prefer. Because the switch element comes along with the ',
        },
        {
          kind: 'code',
          text: '::thumb',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: '::track',
        },
        {
          kind: 'text',
          text: ' pseudo-elements, we can check for their support to then infer whether the switch itself is supported.',
        },
      ],
    },
    {
      code: `@supports selector(::thumb) {
  /* The switch is supported. Style away! */
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Or, if you want to default to switch-supported styles, you can conditionally check for the inverse by using the ',
        },
        {
          kind: 'code',
          text: 'not',
        },
        {
          kind: 'text',
          text: ' keyword.',
        },
      ],
    },
    {
      code: `@supports not selector(::thumb) {
  /* The switch is _not_ supported. Fallback styles go here. */
}`,
      kind: 'code',
      language: 'css',
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Detecting With JavaScript',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'There may be a need to detect the use of the ',
        },
        {
          kind: 'code',
          text: 'switch',
        },
        {
          kind: 'text',
          text: ' attribute outside of CSS. For this, we can create an input element and check for the ',
        },
        {
          kind: 'code',
          text: 'switch',
        },
        {
          kind: 'text',
          text: ' attribute pin JavaScript. If the attribute exists, we will add a class to the root element of the document for CSS styling later.',
        },
      ],
    },
    {
      code: `function checkForSwitchSupport() {
  const input = document.createElement('input');
  input.type = 'checkbox'
  
  if ('switch' in input) {
    return true;
  }

  return false
}

if (checkForSwitchSupport()) {
  document.documentElement.classList.add('has-switch');
}


.has-switch input\\[type="checkbox"\\][switch] {
  accent-color: var(--brand-color-accent-primary);
}`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Switch Considerations',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With any new feature, there is a period where we have to learn how it works and how to use it. When that feature is particularly experimental and only supported by one of the major browsers, there is a bit more nuance to uncover and understand.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Checkboxes: The Same But Different',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Adding a ',
        },
        {
          kind: 'code',
          text: 'switch',
        },
        {
          kind: 'text',
          text: ' attribute to a checkbox input is nice and convenient, but it comes with some assumptions. At the core, I believe this syntax implies that a switch and checkbox are the same thing, only visually different. That’s just not the case, though.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'There are two core markup differences between the two inputs.',
        },
      ],
    },
    {
      changeId: 'checkboxes-can-be-required',
      kind: 'note',
    },
    {
      items: [
        {
          text: [
            {
              kind: 'text',
              text: 'A checkbox can be set to an ',
            },
            {
              kind: 'strong',
              text: 'indeterminate state',
            },
            {
              kind: 'text',
              text: ' — a switch cannot.',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'A switch can be ',
            },
            {
              kind: 'strong',
              text: 'marked as required',
            },
            {
              kind: 'text',
              text: ' — a checkbox cannot.',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: true,
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Since both controls can be created with the same input, it’s inevitable that these attributes will become mixed and work unexpectedly.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The differences don’t stop at the markup conventions, though. How assistive technologies communicate checkboxes and switches is different as well. The state of checkboxes is communicated as ',
        },
        {
          kind: 'emphasis',
          text: '“checked” or “unchecked”',
        },
        {
          kind: 'text',
          text: '. Meanwhile, a switch is communicated as ',
        },
        {
          kind: 'emphasis',
          text: '“on”',
        },
        {
          kind: 'text',
          text: ' or ',
        },
        {
          kind: 'emphasis',
          text: '“off”',
        },
        {
          kind: 'text',
          text: '. This may not seem like a big difference — and perhaps it isn’t — but grouping these two controls together leaves room for ambiguity. This is evident in our styling when targeting “on” switches with the ',
        },
        {
          kind: 'code',
          text: ':checked',
        },
        {
          kind: 'text',
          text: ' pseudo selector. It’s a subtle distinction, but a distinction nonetheless.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Switches and checkboxes are similar, yes, but ',
        },
        {
          kind: 'strong',
          text: 'is coupling these two controls the right approach?',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Accessibility (A11y): Understanding The Differences',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Whenever we’d style over a checkbox to create a switch, we (hopefully) also attach ',
        },
        {
          kind: 'code',
          text: 'role="switch"',
        },
        {
          kind: 'text',
          text: ' to the component. Doing this has traditionally allowed assistive technologies to better understand the control. So, how is the ',
        },
        {
          kind: 'emphasis',
          text: 'new',
        },
        {
          kind: 'text',
          text: ' switch control interpreted by assistive technologies?',
        },
      ],
    },
    {
      href: 'https://vimeo.com/949655471',
      kind: 'embed',
      provider: 'vimeo',
      title:
        'VoiceOver communicates the switch control while using Safari on Mac',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In this video, we learn how VoiceOver communicates the switch control while using Safari on Mac. But VoiceOver is just one — and not exactly the most representative — screen reader, and testing can and should be done with others.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          href: 'https://adrianroselli.com/2021/10/switch-role-support.html#Testing',
          kind: 'link',
          label:
            'Adrian Roselli has already published a round of thorough testing',
        },
        {
          kind: 'text',
          text: ' of different combinations of browsers and screen readers from 2022, but maintained with platform updates along the way. ',
        },
        {
          kind: 'strong',
          text: 'Spoiler alert:',
        },
        {
          kind: 'text',
          text: ' Results are utterly mixed, and the switch should stay out of production at the moment. Adrian offers deeper context:',
        },
      ],
    },
    {
      changeId: 'in-the-html-standard',
      kind: 'note',
    },
    {
      attribution: 'Adrian Roselli',
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: '“For more context, a switch element was ',
          },
          {
            href: 'https://github.com/whatwg/html/issues/4180',
            kind: 'link',
            label: 'proposed with WHATWG HTML in 2018',
          },
          {
            kind: 'text',
            text: ', ',
          },
          {
            href: 'https://github.com/tkent-google/std-switch/blob/master/README.md',
            kind: 'link',
            label: 'Google worked on it for a while',
          },
          {
            kind: 'text',
            text: ', along with the ',
          },
          {
            href: 'https://discourse.wicg.io/t/proposal-a-toggle-switch-control-element/3620',
            kind: 'link',
            label: 'some WICG discussion',
          },
          {
            kind: 'text',
            text: ', then abandoned it. ',
          },
          {
            href: 'https://github.com/openui/open-ui/issues/338',
            kind: 'link',
            label: 'Open-UI started a discussion in 2021',
          },
          {
            kind: 'text',
            text: ', but other than a comment on ',
          },
          {
            href: 'https://github.com/openui/open-ui/issues/338#issuecomment-1673839549',
            kind: 'link',
            label: 'valid indeterminate use cases',
          },
          {
            kind: 'text',
            text: ', has mostly died there.',
          },
        ],
        [
          {
            kind: 'text',
            text: 'Then in July 2023 […] a new contributor filed a ',
          },
          {
            href: 'https://github.com/whatwg/html/pull/9546',
            kind: 'link',
            label: 'WHATWG PR to add a switch attribute',
          },
          {
            kind: 'text',
            text: ' to a checkbox and here we are. Note that it has not been merged into WHATWG HTML, so Apple Safari has chosen to get way ahead of this one.”',
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Curiously, while VoiceOver announces the switch as either “on” or “off,” if we inspect the switch and review its accessibility properties in Safari’s developer tools, we will still see a reference to “checked.”',
        },
      ],
    },
    {
      image: {
        alt: 'The Accessibility Settings of a switch control is Safari developer tools',
        src: image1AccessibilitySettingsSwitchControlImage,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Communication is one aspect of the control’s accessibility. Earlier in 2024, there were issues where the ',
        },
        {
          href: 'https://front-end.social/@alvaromontoro/111763578202895753',
          kind: 'link',
          label: 'switch would not adjust to page zoom levels properly',
        },
        {
          kind: 'text',
          text: ', leading to poor or broken visibility of the control. However, at the time I am writing this, Safari looks to have resolved these issues. Zooming retains the visual cohesion of the switch.',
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
          text: 'switch',
        },
        {
          kind: 'text',
          text: ' attribute seems to take accessibility needs into consideration. However, this doesn’t prevent us from using it in inaccessible and unusable ways. As mentioned, mixing the ',
        },
        {
          kind: 'code',
          text: 'required',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'indeterminate',
        },
        {
          kind: 'text',
          text: ' properties between switches and checkboxes can cause unexpected behavior for people trying to navigate the controls. Once again, Adrian sums things up nicely:',
        },
      ],
    },
    {
      attribution: 'Adrian Roselli',
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: '“The ',
          },
          {
            kind: 'code',
            text: 'switch',
          },
          {
            kind: 'text',
            text: ' role does not allow mixed states. Ensure your switch never gets set to a mixed state; otherwise, well, problems.”',
          },
        ],
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Internationalization (I18N): Which Way Is On?',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Beyond the accessibility of the switch control, what happens when the switch interacts with different writing modes?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When creating the switch, we had to ensure the use of logical CSS to support different writing modes and directions. This is because a switch being in its right-most position (or inline ending edge) doesn’t mean “on” in some environments. In some languages — e.g., those that are written right-to-left — the left-most position (or inline starting edge) on the switch would likely imply the “on” state.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'While we should be writing logical CSS by default now, the new switch control removes that need. This is because the control will adapt to its nearest ',
        },
        {
          kind: 'code',
          text: 'writing-mode',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'direction',
        },
        {
          kind: 'text',
          text: ' properties. This means that in left-to-right environments, the switch’s right-most position will be its “on” state, and in right-to-left environments, its left-most position will be the “on” state.',
        },
      ],
    },
    {
      href: 'https://codepen.io/smashingmag/pen/YzbWdGv',
      kind: 'embed',
      provider: 'codepen',
      title: 'Safari Switch Control - Styling [forked]',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Final Thoughts',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'As we continue to push the web forward, it’s natural for our tools to evolve alongside us. The switch control is a welcome addition to HTML for eliminating the checkbox hacks we’ve been resorting to for years.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'That said, combining the checkbox and switch into a single input, while being convenient, does raise some concerns about potential markup combinations. Despite this, I believe this can ultimately be resolved with linters or by the browsers themselves under the hood.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Ultimately, ',
        },
        {
          kind: 'strong',
          text: 'having a native approach to switch components can make the accessibility and usability of the control far more consistent',
        },
        {
          kind: 'text',
          text: ' — assuming it’s ever supported and adopted for widespread use.',
        },
      ],
    },
  ],
  date: '2024-05-24',
  keyPoints: [
    'The switch attribute turns a native checkbox into a switch.',
    'The ::thumb and ::track pseudo-elements style it, without rebuilding the control.',
    'A switch is only ever on or off, while a checkbox can also be indeterminate.',
    'At the time of writing only Safari has it, so it isn’t ready for production.',
  ],
  publication: {
    href: 'https://www.smashingmagazine.com/2024/05/switching-it-up-html-latest-control/',
    name: 'Smashing Magazine',
  },
  slug: 'switching-it-up-with-htmls-latest-control',
  summary:
    'A first look at the native switch attribute for checkbox inputs, now part of the HTML Standard.',
  tags: ['accessibility', 'html'],
  title: 'Switching It Up With HTML’s Latest Control',
  updates: [
    {
      changes: [
        {
          id: 'in-the-html-standard',
          replaced: {
            from: 'A first look at the proposed native switch attribute for checkbox inputs.',
            to: 'A first look at the native switch attribute for checkbox inputs, now part of the HTML Standard.',
          },
          sources: [
            {
              href: 'https://html.spec.whatwg.org/multipage/input.html',
              label: 'HTML Standard',
            },
          ],
          text: [
            [
              { kind: 'text', text: 'The ' },
              { kind: 'code', text: 'switch' },
              {
                kind: 'text',
                text: ' attribute is now part of the WHATWG HTML Standard, so it is no longer a proposal that hasn’t been merged. The standard defines a checkbox input with the attribute as a switch control with only two states, which indicate whether it is checked.',
              },
            ],
          ],
          title: 'Switch is in the HTML Standard',
        },
        {
          id: 'checkboxes-can-be-required',
          sources: [
            {
              href: 'https://html.spec.whatwg.org/multipage/input.html',
              label: 'HTML Standard',
            },
          ],
          text: [
            [
              { kind: 'text', text: 'The HTML Standard lists ' },
              { kind: 'code', text: 'required' },
              {
                kind: 'text',
                text: ' among the attributes that apply to a checkbox input, with or without the ',
              },
              { kind: 'code', text: 'switch' },
              {
                kind: 'text',
                text: ' attribute, so a checkbox can be marked as required as well as a switch.',
              },
            ],
          ],
          title: 'Checkboxes can be required too',
        },
      ],
      date: '2026-12-15',
      isSignificant: true,
      summary:
        'The switch attribute is now part of the WHATWG HTML Standard, as a switch control with only two states.',
    },
  ],
} satisfies ArticleContent;
