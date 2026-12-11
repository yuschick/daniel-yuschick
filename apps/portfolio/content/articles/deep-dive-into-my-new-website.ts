import image1Rnvfp7jqyxxhuypmskywfwImage from '@portfolio-assets/articles/deep-dive-into-my-new-website/1-rnvfp7jqyxxhuypmskywfw.jpeg';

import type { ArticleContent } from './article.types';

/** Generated from the old site's `src/articles/deep-dive-into-my-new-website.md` (0ab96aa). */
export const deepDiveIntoMyNewWebsite = {
  body: [
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Can you believe it's been three years since I've last updated my personal website? Three!?!? I sure can't. Since then, I've moved countries, visited many others, completed my horror movie sleeve, written a novel, and am currently laid off surviving a pandemic.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Of course, in similarly dramatic fashion, the world of frontend development has also changed. It was about time my personal site did, too.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'The Goals',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When I first started with design ideas, the goal was simple--simplicity. I wanted simple content, simple maintenance, and simple consumption.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "My previous sites, dating as far back as I can remember, focused solely on my life as a frontend developer but I didn't want that anymore. Instead, I wanted something more high level and broad. I wanted to create a site that represented more of me, my interests, goals, and personality.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'That said, with a clear primary goal, my developer sense tingled and I was ready to explore some new (',
        },
        {
          kind: 'emphasis',
          text: 'to me',
        },
        {
          kind: 'text',
          text: ') tech and tooling.',
        },
      ],
    },
    {
      image: {
        alt: 'Seth Meyers segue meme',
        src: image1Rnvfp7jqyxxhuypmskywfwImage,
      },
      kind: 'image',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Tech Stack',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'It must have been muscle memory because once I decided to create my repo and architect the site, I opened my terminal and started typing ',
        },
        {
          kind: 'code',
          text: 'create-react-app',
        },
        {
          kind: 'text',
          text: '. When I built my last site, I was quite new to React. Three (',
        },
        {
          kind: 'emphasis',
          text: '!?!?!)',
        },
        {
          kind: 'text',
          text: ' years later and its apparently second nature.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'I wanted to change it up, but like, only a bit.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Enter ',
        },
        {
          href: 'https://www.gatsbyjs.org/',
          kind: 'link',
          label: 'Gatsby',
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
          text: 'Two areas my last site suffered were performance and SEO. Sacrilegious, I know! Using ',
        },
        {
          href: 'https://www.gatsbyjs.org/',
          kind: 'link',
          label: 'Gatsby',
        },
        {
          kind: 'text',
          text: ' as my framework seemed to address both of those concerns out of the box along with so much more. I liked the idea of serving static pages, which worked for a lot of my content, but with the ability to write ',
        },
        {
          kind: 'code',
          text: 'fetch',
        },
        {
          kind: 'text',
          text: ' queries for dynamic content where I needed it.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'It took about a day for me to become productive in the new environment. ',
        },
        {
          kind: 'emphasis',
          text: 'I mean, why do I have to write a GraphQl query to display an image!?',
        },
        {
          kind: 'text',
          text: ' But after that initial learning curve, I started seeing the benefits of the endeavour. I was excited about the improved performance, wide ecosystem of plugins, the incredible feature set of Gatsby Image, and about digging into something new.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'That feeling is the reason I got into development all those years ago and still enjoy it.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With the framework in place, adding in other familiar pieces like ',
        },
        {
          href: 'https://www.netlify.com/',
          kind: 'link',
          label: 'Netlify',
        },
        {
          kind: 'emphasis',
          text: ',',
        },
        {
          kind: 'text',
          text: ' ',
        },
        {
          href: 'https://graphql.org/',
          kind: 'link',
          label: 'GraphQl',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          href: 'https://www.typescriptlang.org/',
          kind: 'link',
          label: 'TypeScript',
        },
        {
          kind: 'text',
          text: ', and ',
        },
        {
          href: 'https://styled-components.com/',
          kind: 'link',
          label: 'Styled Components',
        },
        {
          kind: 'text',
          text: ' gave me a chance to get more experience with tools I already use.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The initial MVP took a week(',
        },
        {
          kind: 'emphasis',
          text: 'ish',
        },
        {
          kind: 'text',
          text: ") of all-consumed development, and now that the proverbial dust is settling, it's nice taking a step back to digest what just happened.",
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Takeaways',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "While building the site, I'd taken note of several things that had either given me trouble or kept me from it. Most of them will become full posts themselves but I wanted to highlight them here.",
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Gatsby Image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Believe it or not, after the rough start, Gatsby Image turned out to be one of my favorite pieces of this project. After getting my head around it, the ability to optimize images for countless settings and format them with fallbacks not only handled my images better than I could have done myself but it did so in a fraction of the time I would have spent.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Read more about my experience with Gatsby Image: ',
        },
        {
          href: '/articles/art-direction-with-gatsby-image-&-the-aspect-ratio-bug/',
          kind: 'link',
          label: 'Art Direction with Gatsby Image & the Aspect Ratio Bug',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'CSS Clamp()',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'I stumbled across ',
        },
        {
          kind: 'code',
          text: 'clamp()',
        },
        {
          kind: 'text',
          text: ' while looking into fluid typography options. The main process I was familiar with involves writing ',
        },
        {
          kind: 'code',
          text: 'calc',
        },
        {
          kind: 'text',
          text: " equations against the display width that, for me, made the code hard to read. The result wasn't visible in the code and I felt helpless when it came to extreme display sizes. However, using ",
        },
        {
          kind: 'code',
          text: 'clamp()',
        },
        {
          kind: 'text',
          text: ' addressed both of those concerns by allowing me to define minimum and maximum font-sizes and let the font scale fluidly between the two. I may not know the exact ',
        },
        {
          kind: 'code',
          text: 'font-size',
        },
        {
          kind: 'text',
          text: " on a specific phone or 24\" monitor but I do know it'll be within that range and that's good enough for me.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Read more about how I used ',
        },
        {
          kind: 'code',
          text: 'clamp()',
        },
        {
          kind: 'text',
          text: ': ',
        },
        {
          href: '/articles/fluid-typography-with-css-clamp-is-my-new-favorite-thing',
          kind: 'link',
          label: 'Fluid Typography with CSS Clamp() is My New Favorite Thing',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Fighting CORS with Netlify Functions',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "I don't know many developers who haven't dropped an F-bomb or two at CORS errors. While in local development, it's fine prefacing third-party API requests with a proxy like ",
        },
        {
          href: 'https://cors-anywhere.herokuapp.com/',
          kind: 'link',
          label: 'CORS-Anywhere',
        },
        {
          kind: 'text',
          text: " but in production, that's just not going to fly.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Luckily, Netlify Functions stepped up in the clutch. Using the Netlify CLI, I was able to create a ',
        },
        {
          kind: 'code',
          text: 'node-fetch',
        },
        {
          kind: 'text',
          text: ' proxy that runs both locally and in production to bypass infuriating CORS issues. ',
        },
        {
          kind: 'emphasis',
          text: '[sigh of relief]',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Spotify Auth',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "This one is just a personal victory. For some reason, I've had a mental block toward the Spotify API and its authorization process. But I was determined to display my love of power metal on this site. I worked my way through all the codes, tokens, and secrets to finally unravel that mystery.",
        },
      ],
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
          text: "From the design to the implementation, I'm so excited about this site. I believe it's a good representation of both who and where I am as an individual. Taking on some new tech and digging further into familiar libraries reminded me of why I got into development and how much fun it can be.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Creativity, challenge, and change are why I enjoy development and this project checked all those boxes.',
        },
      ],
    },
  ],
  date: '2020-05-05',
  slug: 'deep-dive-into-my-new-website',
  summary:
    "Can you believe it's been three years since I last updated my personal website? A lot has changed since then, and it's time my website did, too.",
  title: 'Deep Dive into My New Website (2020)',
} satisfies ArticleContent;
