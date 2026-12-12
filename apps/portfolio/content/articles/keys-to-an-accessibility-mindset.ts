import colorOnly1Image from '@portfolio-assets/articles/keys-to-an-accessibility-mindset/color-only-1.jpeg';
import colorOnly2Image from '@portfolio-assets/articles/keys-to-an-accessibility-mindset/color-only-2.jpeg';
import navDesignImage from '@portfolio-assets/articles/keys-to-an-accessibility-mindset/nav-design.jpeg';
import pourPrinciplesImage from '@portfolio-assets/articles/keys-to-an-accessibility-mindset/pour-principles.jpeg';

import type { ArticleContent } from './article.types';

/** Generated from the old site's `src/articles/keys-to-an-accessibility-mindset.md` (0ab96aa). */
export const keysToAnAccessibilityMindset = {
  body: [
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: 'QUICK SUMMARY ↬',
        },
        {
          kind: 'text',
          text: ' An accessible product can be daunting to build, particularly during development if accessibility isn’t considered from the beginning. At times, it can feel like throwing random aria-attributes at the wall to see what sticks. There’s so much nuance and technical depth to consider, that many find it easier to not consider it at all. However, this article will demonstrate three keys for approaching and developing accessible content, without leaving you lost in the weeds.',
        },
      ],
    },
    {
      kind: 'divider',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'How many times have you heard this when asking about web accessibility? “It’s something we’d like to do more of, but we don’t have the time or know-how.”',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'From a broad perspective, web accessibility and its importance are understood. Most people will say it’s important to create a product that can be used by a wide array of people with an even wider range of needs and capabilities. However, that is most likely where the conversation ends. Building an accessible product requires commitment from every role at every step of the process. Time, priorities and education, for all involved, so often get in the way.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Performing an accessibility audit can cost a lot of time and money. The results can cost even more with just design, development and QA (Quality Assurance). An audit becomes even more expensive when considering the other heavy investment. For every role, the learning curve for accessibility can be steep.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'There’s so much nuance and technical depth when learning about web accessibility. It’s easy to feel lost in the trees. Instead, this article will take a look at the forest as a whole, and demonstrate three keys for approaching accessibility naturally.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'The POUR Principles of Web Accessibility',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'It may sound too simple, but we can break web accessibility down into four core principles—Perceivable, Operable, Understandable and Robust. These principles, known as POUR, are the perfect starting point for learning about how to approach accessibility.',
        },
      ],
    },
    {
      image: {
        alt: 'Four diamond designs highlighting the core principles of web accessibility, perceivable, operable, understandable and robust.',
        src: pourPrinciplesImage,
      },
      kind: 'image',
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Perceivable',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'What does it mean for content to be perceivable?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Let’s say you’re experiencing this article by reading it. That would mean the content is perceivable to people who are sighted. Perhaps, you’re listening to it. That would mean the content is perceivable by people who engage with content audibly.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The more perceivable your content is, the more ways people can engage with it.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Common examples of perceivable content would be:',
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              kind: 'text',
              text: 'Images with descriptive alternative text',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'Videos with captions and/or subtitles',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'Indicating state with more than just color',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: false,
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'A terrific real-world example of perceivable content is a crosswalk. When it is not safe to cross the street, there is a red icon of a standing figure and a slow, repeating beep. Then, once the streetlights change and people can cross safely, the icon changes to a green figure walking and the beeping speeds up. The crosswalk communicates with understandable icons, color and sound to create a comprehensive and safe experience.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Operable',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Operable content determines whether a person can use a product or navigate a website.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'It is common for the person developing a product to create one that works for themselves. If that person uses a mouse and clicks around the website, that’s often the first, and sometimes only, experience they develop. However, the ways for operating a website extend far beyond a traditional mouse and keyboard.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Some important requirements for operable content are:',
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              kind: 'text',
              text: 'All functionality available by mouse must be available by keyboard',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'Visible and consistent keyboard focus for all interactive elements',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'Pages have clear titles and descriptive, sequential headings',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: false,
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Understandable',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'What good is creating content, if the people consuming it can not understand it?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Understandable content is more than defining acronyms and terms. A product must be consistent and empathetic in both its design and content.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Ways to create an understandable experience would include:',
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              kind: 'text',
              text: 'Defining content language(s) to allow assistive technologies to interpret correctly',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'Navigations that are repeated across pages are in the same location',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'Error messages are descriptive and, when possible, actionable',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: false,
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In Jenni Nadler’s article, ',
        },
        {
          href: 'https://wix-ux.com/when-life-gives-you-lemons-write-better-error-messages-46c5223e1a2f',
          kind: 'link',
          label: '“When Life Gives You Lemons, Write Better Error Messages”',
        },
        {
          kind: 'text',
          text: ', she describes her team’s approach to error messaging at ',
        },
        {
          href: 'https://www.wix.com/',
          kind: 'link',
          label: 'Wix',
        },
        {
          kind: 'text',
          text: '. With clear language and an empathetic tone, they’ve created a standard in understandable messaging.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Robust',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In a way, many of us are already familiar with creating robust content.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If you’ve ever had to use a compiler like Babel to transpile JavaScript for greater support, you’ve created more robust content. Now, JavaScript is just one piece of the frontend, and that same broad, reliable approach should be applied to writing semantic HTML.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Ways to create robust markup include:',
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              kind: 'text',
              text: 'Validating the rendered HTML to ensure devices can reliably interpret it',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'Using markup to assign names and roles to non-native elements',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: false,
    },
    {
      kind: 'divider',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The POUR principles of web accessibility lay a broad, if a bit abstract, foundation. Yet, it can still feel like a lot to consider when facing roadmaps with other priorities. This depth of information and considerations can be enough to turn some people away.',
        },
      ],
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'Web accessibility is not all or nothing.',
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Even small improvements can have a big impact on the accessibility of a product. The same way software development has moved away from the waterfall approach, we can look at web accessibility with the same incremental mindset.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Even so, sometimes it’s easier to learn more about something you already know than to learn about something anew. At least, that’s what this entire article is relying upon.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With slight adjustments to how we approach the design and development of a product, we can create one that more closely aligns with the POUR principles of accessibility, but in a way that feels natural and intuitive to what we already know.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Keys To An Accessibility Mindset',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'There’s a lot to learn about web accessibility. While the POUR principles make the process more approachable, it can still feel like a lot. Instead, by applying these keys to our approach, we can dramatically improve the accessibility of a product and reduce the risk of exhaustive refactors in the future.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Markup Must Communicate As Clearly As Design',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When working from a design, it’s common to build what we see. However, the visual design is only one part of creating ',
        },
        {
          kind: 'emphasis',
          text: 'perceivable',
        },
        {
          kind: 'text',
          text: ' content.',
        },
      ],
    },
    {
      image: {
        alt: 'An example of a site navigation showing the active page with a different background color and underline.',
        src: navDesignImage,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Let’s consider the navigation of a website. When a person is on a specific page, we highlight the corresponding link in the navigation with a different background color. Visually, this makes the link stand out. But what about other methods of perception?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Content becomes more perceivable when its markup communicates as clearly as its design.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When dealing with the navigation, what exactly are we communicating with the contrasting styles? We’re trying to say “this is the page you’re on right now.” While this works visually, let’s look at how our markup can communicate just as clearly.',
        },
      ],
    },
    {
      code: `<a aria-current="page" href="/products">
    Products
</a>`,
      kind: 'code',
      language: 'jsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'By setting ',
        },
        {
          kind: 'code',
          text: 'aria-current="page"',
        },
        {
          kind: 'text',
          text: ' on the anchor of the current page, we communicate with markup the same information as the design. This makes the content perceivable to assistive technologies, such as screen readers.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In this demo, we’ll hear the difference perceivable markup can make. ',
        },
        {
          href: 'https://codepen.io/DanielYuschick/pen/ZEjXWaZ',
          kind: 'link',
          label: 'View the demo on CodePen',
        },
      ],
    },
    {
      href: 'https://vimeo.com/789966703',
      kind: 'embed',
      provider: 'vimeo',
      title: 'Indicate Current Page with Aria Current',
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'As a bonus, instead of creating an ',
          },
          {
            kind: 'code',
            text: '.active',
          },
          {
            kind: 'text',
            text: ' class to style the navigation, make your styles more resilient and reflective of the HTML state by using the ',
          },
          {
            kind: 'code',
            text: '[aria-current="page"]',
          },
          {
            kind: 'text',
            text: ' selector.',
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The active page of a navigation is just one minor example of perceivable content. The idea of this article is not to focus on the markup, specifically. Instead, we want to focus on how to think about the development process in a way that leads to accessible content.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When building out a design, though, how can we identify areas that will probably need additional layers of perceivable markup?',
        },
      ],
    },
    {
      items: [
        {
          children: {
            items: [
              {
                text: [
                  {
                    kind: 'emphasis',
                    text: 'e.g. Active navigation page, active tab, loading, disabled',
                  },
                ],
              },
            ],
            kind: 'list',
            ordered: false,
          },
          text: [
            {
              kind: 'text',
              text: 'When the design visually communicates state',
            },
          ],
        },
        {
          children: {
            items: [
              {
                text: [
                  {
                    kind: 'emphasis',
                    text: 'e.g. Toast message, dialogs, popover menus, error messages, tooltips',
                  },
                ],
              },
            ],
            kind: 'list',
            ordered: false,
          },
          text: [
            {
              kind: 'text',
              text: 'When information is outside the flow of content',
            },
          ],
        },
        {
          children: {
            items: [
              {
                text: [
                  {
                    kind: 'emphasis',
                    text: 'e.g. Notifications, chat windows, tabbed content, immediate attention alerts',
                  },
                ],
              },
            ],
            kind: 'list',
            ordered: false,
          },
          text: [
            {
              kind: 'text',
              text: 'When content is dynamic / live',
            },
          ],
        },
        {
          children: {
            items: [
              {
                text: [
                  {
                    kind: 'emphasis',
                    text: 'e.g. Progress bars, accordions, select menus',
                  },
                ],
              },
            ],
            kind: 'list',
            ordered: false,
          },
          text: [
            {
              kind: 'text',
              text: 'When recreating standard elements',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: false,
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Of course, we can preface this all with a big ol’ it depends, but these categories can define a great baseline. To show this further, let’s look at another example.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'We’re used to engaging with live data, like friend requests and chat messages. If a notification is important enough to be communicated visually, it’s important enough to be communicated in other ways, too.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In the following live notification demo, we’ll hear the difference perceivable markup can make. ',
        },
        {
          href: 'https://codepen.io/DanielYuschick/pen/oNMGZJr',
          kind: 'link',
          label: 'View the demo on CodePen',
        },
      ],
    },
    {
      href: 'https://vimeo.com/790112069',
      kind: 'embed',
      provider: 'vimeo',
      title: 'Aria Live Notification Announcement',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'While some people may see the notification bubble, using perceivable markup ensures that we communicate the same information in multiple ways.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'It’s important to note that while many people benefit from perceivable markup, it does not take away from those who do not. This is not a matter of prioritizing some over others. It’s about providing a consistent experience for all.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Of course, perceivable content is only one of the POUR principles. But a person can’t often consume content if it’s not operable first. Which leads to the second key to an accessibility mindset.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Markup Is Functional, Not Visual',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The beautiful thing about design is its ability to transform basic tasks into appealing design languages. However, the way something looks is not always indicative of how it works.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Ensuring all the content functions as expected is required for an operable experience.',
        },
      ],
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'When writing the HTML markup for an element, it should be done relative to the element’s functionality, not its appearance.',
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'HTML is a functional language, while CSS is its visual counterpart. Therefore, the HTML for an element should be relative to its functionality, not its appearance. This will help enforce the previous key, that markup communicates as clearly as design, and define a baseline of accessibility from the start.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Let’s return to the example of a website navigation.',
        },
      ],
    },
    {
      image: {
        alt: 'An example of a site navigation showing the active page with a different background color and underline.',
        src: navDesignImage,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Even though navigation items often look like buttons, we understand that they function as links, or anchors, instead. This is the perfect example of marking up an element based on its function, and not its appearance.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When using an anchor tag, we receive several expected functional benefits by default. The anchor will support keyboard focus. Hovering or focusing an anchor will reveal the URL to preview. Lastly, whether with a keyboard shortcut or through the context (right-click) menu, a link can be opened in a new window or tab.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If we marked up a navigation item like it appeared, as a ',
        },
        {
          kind: 'code',
          text: 'button',
        },
        {
          kind: 'text',
          text: ', we would lose the last two expected behaviors of anchor tags. When we break the expectations of an element, accessibility will suffer the most.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The following demo highlights the functional differences when using ',
        },
        {
          kind: 'code',
          text: 'a',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          kind: 'code',
          text: 'button',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'div',
        },
        {
          kind: 'text',
          text: ' elements as a link. By navigating the demo with our keyboard, we can see the differences between each variation. ',
        },
        {
          href: 'https://codepen.io/DanielYuschick/pen/rNrGMaG',
          kind: 'link',
          label: 'View the demo on CodePen',
        },
      ],
    },
    {
      href: 'https://codepen.io/DanielYuschick/pen/rNrGMaG',
      kind: 'embed',
      provider: 'codepen',
      title: 'TBC',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'One of the worst, but most common, examples of inoperable content, is using a ',
        },
        {
          kind: 'code',
          text: 'div',
        },
        {
          kind: 'text',
          text: ' instead of an interactive element. A reliable rule is to not style a ',
        },
        {
          kind: 'code',
          text: 'div',
        },
        {
          kind: 'text',
          text: ' to be used as a ',
        },
        {
          kind: 'code',
          text: 'button',
        },
        {
          kind: 'text',
          text: ' or link. It is better to use the semantic element instead.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'But what happens when the design requires more than the native HTML element can support? This is a common problem with progress bars and select menus. But when functional markup cannot meet the design requirements, we must shift from an operable approach to a perceivable one—markup must communicate as clearly as design.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In the following demo, we will compare different variations of a progress bar and how those variations communicate with assistive technologies. ',
        },
        {
          href: 'https://codepen.io/DanielYuschick/pen/PoBJVrQ',
          kind: 'link',
          label: 'View the demo on CodePen',
        },
      ],
    },
    {
      href: 'https://vimeo.com/790353753',
      kind: 'embed',
      provider: 'vimeo',
      title: 'Progress Bar Aria Announcement',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Functional markup will often lead to a more accessible experience. You can hear this in the demo as the screen reader reaches the final progress bar, built with the ',
        },
        {
          kind: 'code',
          text: 'progress',
        },
        {
          kind: 'text',
          text: ' element. But the ',
        },
        {
          kind: 'code',
          text: 'progress',
        },
        {
          kind: 'text',
          text: ' element has its styling limitations.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When we cannot use functional elements, we must create perceivable ones.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'We built the first progress bar in the demo without perceivable markup. So the screen reader cannot access it, and instead, reads out “25 percent” with no context. This doesn’t provide much value to a person. However, assistive technologies can reach the second progress bar, which has perceivable markup and provides context to its value.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'To ensure content is operable, we must write markup based on the function of the element, not its appearance. When the functional element is too limited, or does not exist, we must return to our first key and build perceivable content.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Use More Than Color To Indicate State',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Sometimes, to create a clean design, we’ll exclude valuable elements. We can see this anytime an application’s focus rings are removed. Not only should our markup be perceivable, but our designs should be, too. We can do this by indicating information with more than just color.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Consider the following example taken from a recent flight. At first glance, can you tell which measurement system is active?',
        },
      ],
    },
    {
      image: {
        alt: 'A flight details screen giving information about the trip between Helsinki and Kigali. The values are shown in metric units, but the active measurement is only indicated with a slight color change.',
        src: colorOnly1Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Without first looking at the altitude and ground speed values, I couldn’t tell which system was active. Maybe the imperial option was active, since it was the same color as the data. But, maybe the metric option was active because it was a different color.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'While it may take us a moment to figure out which option is active, it’s an unnecessary one caused by indicating state with only color.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In the following mockup, we underline the active option and increase its font weight. With these details, it’s now easier to understand the active state of the screen.',
        },
      ],
    },
    {
      image: {
        alt: 'A flight details screen giving information about the trip between Helsinki and Kigali. The values are shown in metric units, and the active measurement is indicated with a different font weight, color and text decoration.',
        src: colorOnly2Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'So much of creating perceivable content comes down to communicating in layers. When we write perceivable markup, we’re creating an extra layer of information. Designing is no different. If we indicate state with only color, that’s one layer. When we add an underline and font weight, we add additional layers of communication.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'People learn and experience in different ways. Consider a book which has an audio version and a movie adaptation. Some people will read the book. Others will listen to it. Others, still, will watch the movie. When we communicate in layers, more people benefit.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Review',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Most people will agree that web accessibility is important. But they will also agree that it can be difficult. With so many combinations of hardware and software, and so many nuances with each, accessibility can feel overwhelming.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'It’s easy to become lost in the weeds of code samples and articles trying to help. One article may suggest an approach, while a second article suggests another. If we’re not able to test each scenario ourselves, it can often feel like guessing. Guessing can be disheartening, even discouraging. It can turn people away from accessibility.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Instead, we can have a dramatic impact on the accessibility of our work by not focussing on specific details, but by adjusting how we approach a design from the start. One of the most challenging areas of accessibility is knowing when and where it’s needed. With the keys to an accessibility mindset, we can identify those areas and understand what they need. We may not know how to provide a perceivable or operable experience, but it’s easier to find the answer when you understand the question.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'I should note, though, that applying these keys will not ensure your work is accessible. Will it make a positive impact? Yes. But accessibility extends far beyond design and development. For as long as a product is changing, a commitment to accessibility must remain at every step and in every role from leadership on down.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Ensuring markup communicates as clearly as its design will help provide perceivable content. Writing functional markup instead of visual will help make that content operable. If the functional markup cannot be styled, then return to the first key, and make it perceivable.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Remember, creating an accessible experience for some doesn’t take away from others.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If we think back to the cross walk example, who are some people who benefit from their design? Of course, those who are blind, even partially, can benefit. But what about a person looking down at their phone? The audible cue can grab their attention to let them know when it’s safe to cross. I’ve benefited from crosswalks in this way. How about a parent using the lights to teach their child how to cross? Everybody can benefit from the accessible design of a crosswalk. Of course, if a person wants to cross when they feel comfortable, regardless of the state of the crosswalk, they can. The accessible design does not prevent that experience. It enables that experience for others.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Accessible design is good design, and it all starts with our mindset.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Resources',
    },
    {
      items: [
        {
          text: [
            {
              href: 'https://codepen.io/collection/wayWEE',
              kind: 'link',
              label: 'Keys to an Accessibility Mindset Collection on CodePen',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://wix-ux.com/when-life-gives-you-lemons-write-better-error-messages-46c5223e1a2f',
              kind: 'link',
              label:
                '“When Life Gives You Lemons, Write Better Error Messages”',
            },
            {
              kind: 'text',
              text: ' - Jenni Nadler',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: false,
    },
  ],
  date: '2023-02-20',
  publication: {
    href: 'https://www.smashingmagazine.com/2023/02/keys-accessibility-mindset/',
    name: 'Smashing Magazine',
  },
  relatedTalk: 'keys-to-an-accessibility-mindset',
  slug: 'keys-to-an-accessibility-mindset',
  summary:
    'Accessibility as a mindset, not a checklist: POUR plus three keys, communicative markup, functional markup and more than color for state.',
  tags: ['accessibility', 'html'],
  title: 'Keys To An Accessibility Mindset',
} satisfies ArticleContent;
