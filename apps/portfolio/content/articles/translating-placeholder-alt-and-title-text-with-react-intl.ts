import type { ArticleContent } from './article.types';

/** Generated from the old site's `src/articles/translating-placeholder-alt-&-title-text-with-react-intl.md` (0ab96aa). */
export const translatingPlaceholderAltAndTitleTextWithReactIntl = {
  body: [
    {
      kind: 'heading',
      level: 2,
      text: 'Update: 20 April, 2020',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Since writing the original post, ',
        },
        {
          kind: 'code',
          text: 'react-intl',
        },
        {
          kind: 'text',
          text: ' has released newer versions that include their own hooks, making the process of translating attribute text a bit cleaner. And, arguably, the best part is the incredibly quick migration from the original ',
        },
        {
          kind: 'code',
          text: 'HOC',
        },
        {
          kind: 'text',
          text: ' approach.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'I will be showing the updated code block in this section but for a better understanding and more background, give the original post a glance.',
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
          text: 'Now, when handling translations within your app, ',
        },
        {
          kind: 'code',
          text: 'react-intl',
        },
        {
          kind: 'text',
          text: ' exposes the ',
        },
        {
          kind: 'code',
          text: 'useIntl',
        },
        {
          kind: 'text',
          text: ' hook.',
        },
      ],
    },
    {
      code: "import { useIntl } from 'react-intl';",
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With the hook imported, a new ',
        },
        {
          kind: 'code',
          text: 'intl',
        },
        {
          kind: 'text',
          text: ' instance can be instantiated inside the ',
        },
        {
          kind: 'code',
          text: 'Nav',
        },
        {
          kind: 'text',
          text: ' component providing access to its methods, particularly, ',
        },
        {
          kind: 'code',
          text: 'intl.formatMessage()',
        },
        {
          kind: 'text',
          text: ' which we will use to toggle title texts based on the ',
        },
        {
          kind: 'code',
          text: 'isOpen',
        },
        {
          kind: 'text',
          text: ' state of our component.',
        },
      ],
    },
    {
      code: `import React, { useState } from 'react';\\
import { useIntl } from 'react-intl';

const Nav = () => ({\\
 const [isOpen, setIsOpen] = useState(false);
 const intl = useIntl();

  return (
    <button
      title={isOpen
        ? intl.formatMessage({ id: 'menu.close' })
        : intl.formatMessage({ id: 'menu.open' })}
      onClick={setIsOpen(!isOpen)}
     >
       <Icon type={isOpen ? 'menu_close' : 'menu_open' />
    </button>
  );
})`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Original Post',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Personally, I never looked into internationalization (i18n) until I moved to Finland. None of the projects I had worked on had required it. After spending some time with it, I found that the available libraries, specifically ',
        },
        {
          kind: 'code',
          text: 'react-intl',
        },
        {
          kind: 'text',
          text: ' make the localization process quite smooth with one exception, translating text within attributes such as ',
        },
        {
          kind: 'code',
          text: 'alt',
        },
        {
          kind: 'text',
          text: ' text and ',
        },
        {
          kind: 'code',
          text: 'title',
        },
        {
          kind: 'text',
          text: ' values for icons.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Why are these attributes difficult to translate?',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Translating attribute strings is difficult due to the common implementation of i18n libraries, such as ',
        },
        {
          kind: 'code',
          text: 'react-intl',
        },
        {
          kind: 'text',
          text: ', which will be the library I am working with in this article.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          href: 'https://github.com/yahoo/react-intl',
          kind: 'link',
          label: 'Visit React-Intl on Github',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Let's look at a basic use case with this library.",
        },
      ],
    },
    {
      code: `<button>
    <FormattedMessage id="menu.open" />
</button>`,
      kind: 'code',
      language: 'jsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "In this snippet above, we're overlooking the configuration of the language ",
        },
        {
          kind: 'code',
          text: 'Provider',
        },
        {
          kind: 'text',
          text: ' and looking directly at using the ',
        },
        {
          kind: 'code',
          text: 'FormattedMessage',
        },
        {
          kind: 'text',
          text: ' component. (',
        },
        {
          href: 'https://github.com/yahoo/react-intl/wiki',
          kind: 'link',
          label:
            'To see a full configuration walkthrough, visit the React-Intl docs',
        },
        {
          kind: 'text',
          text: ').',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'But as we can see, the plain ',
        },
        {
          kind: 'code',
          text: 'button',
        },
        {
          kind: 'text',
          text: ' element contains a single string that will translate the ',
        },
        {
          kind: 'code',
          text: 'menu.open',
        },
        {
          kind: 'text',
          text: " string based on the app's language settings. The translation itself, however, is in the form of an individual component which makes the following implementation difficult.",
        },
      ],
    },
    {
      code: `<button title={<FormattedMessage id="menu.open" />}>
    <Icon type="menu" />
</button>`,
      kind: 'code',
      language: 'jsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In the example above, we have a button that contains only a menu icon that will be responsible for toggling the navigation. For accessibility purposes, either the ',
        },
        {
          kind: 'code',
          text: 'button',
        },
        {
          kind: 'text',
          text: ' or ',
        },
        {
          kind: 'code',
          text: 'icon',
        },
        {
          kind: 'text',
          text: ' should have a ',
        },
        {
          kind: 'code',
          text: 'title',
        },
        {
          kind: 'text',
          text: " attribute to verbally communicate with screen readers what the icon does visually. However, even looking at that snippet, I wouldn't expect that to work.",
        },
      ],
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'And that is where the problem lies. How do you translate attribute strings?',
          },
        ],
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Providing Translated Text to Attributes',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "I struggled finding documentation to this challenge and found myself having to do a lot of searching and experimenting on my own until it happened to work. But let's start at the beginning.",
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'injectIntl(component)',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'code',
          text: 'React-Intl',
        },
        {
          kind: 'text',
          text: ' provides a High Order Component (HOC) in its library that we will use called ',
        },
        {
          kind: 'code',
          text: 'injectIntl',
        },
        {
          kind: 'text',
          text: '. This provides us access to the imperative formatting API which we will look at soon.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Let's take a look at our very basic component file.",
        },
      ],
    },
    {
      code: `import React, { Component } from 'react';
import { injectIntl } from 'react-intl';

class Nav extends Component {
  state = {
    isOpen: false
  };

  toggleNav() {
    this.setState({ isOpen: !this.state.isOpen });
  }

  render() {
    return (
      <button
        title={this.isOpen ? 'Close Menu' : 'Open Menu'}
        onClick={this.toggleNav}
      >
        <Icon type={this.isOpen ? 'menu_close' : 'menu_open' />
      </button>
  }
}

export default injectIntl(Nav);`,
      kind: 'code',
      language: 'jsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Here we have a super generic component that will display an icon button. Depending on the state of the navigation, the button will show either the open or close icon with the appropriate instructional title as well with every click toggling the ',
        },
        {
          kind: 'code',
          text: 'isOpen',
        },
        {
          kind: 'text',
          text: ' value in the ',
        },
        {
          kind: 'code',
          text: 'state',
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
          text: 'While exporting the component, we wrap it in the ',
        },
        {
          kind: 'code',
          text: 'injectIntl',
        },
        {
          kind: 'text',
          text: ' HOC providing us access to the formatting API which is passed to the wrapped component via ',
        },
        {
          kind: 'code',
          text: 'props',
        },
        {
          kind: 'text',
          text: '.',
        },
      ],
    },
    {
      code: `render() {
  const { intl } = this.props;
  ...
}`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'After grabbing the ',
        },
        {
          kind: 'code',
          text: 'intl',
        },
        {
          kind: 'text',
          text: " prop from our HOC, we're now able to leverage it and its methods to perform inline translations. For this example, we will look at the ",
        },
        {
          kind: 'code',
          text: 'formatMessage',
        },
        {
          kind: 'text',
          text: ' method which accepts an options object with the required key being an ',
        },
        {
          kind: 'code',
          text: 'id',
        },
        {
          kind: 'text',
          text: ' to the message.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "So let's revisit our ",
        },
        {
          kind: 'code',
          text: 'render',
        },
        {
          kind: 'text',
          text: ' method from our generic component.',
        },
      ],
    },
    {
      code: `render() {
  const { intl } = this.props;

return (
    <button
      title={this.isOpen
        ? intl.formatMessage({ id: 'menu.close' })
        : intl.formatMessage({ id: 'menu.open' })}
      onClick={this.toggleNav}
     >
      <Icon type={this.isOpen ? 'menu_close' : 'menu_open' />
    </button>
}`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "And that's it. By wrapping our ",
        },
        {
          kind: 'code',
          text: 'Nav',
        },
        {
          kind: 'text',
          text: ' component inside of the ',
        },
        {
          kind: 'code',
          text: 'injectIntl',
        },
        {
          kind: 'text',
          text: " HOC, we're able to use the translation API directly making it possible to localize attribute texts.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          href: 'https://github.com/yahoo/react-intl/wiki/API#injection-api',
          kind: 'link',
          label:
            'More information on the Injection API can be found in the docs.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'What about PropTypes?',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In my project, I am using React PropTypes to check data types within my components. That includes checking the ',
        },
        {
          kind: 'code',
          text: 'intl',
        },
        {
          kind: 'text',
          text: ' prop that is passed down from the HOC. To ensure this is covered by type checking, I updated my ',
        },
        {
          kind: 'code',
          text: 'Nav',
        },
        {
          kind: 'text',
          text: ' component with the following:',
        },
      ],
    },
    {
      code: `import { intlShape, injectIntl } from 'react-intl';

NavBar.propTypes = {
    intl: intlShape.isRequired,
};`,
      kind: 'code',
      language: 'ts',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'By using the HOC, I am now able to ensure my input placeholders, image alt texts, icon titles, and any other attribute text values can be translated ensuring accessible communication across locales.',
        },
      ],
    },
  ],
  date: '2018-10-05',
  slug: 'translating-placeholder-alt-and-title-text-with-react-intl',
  summary:
    "React libraries can make content localization a breeze, but attribute text is a struggle. Let's translate alt text and input placeholders with React-Intl.",
  title: 'Translating Placeholder, Alt & Title Text with React-Intl',
} satisfies ArticleContent;
