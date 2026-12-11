import image0FpvBmg26wx4sxImage from '@portfolio-assets/articles/art-direction-with-gatsby-image-and-the-aspect-ratio-bug/0-fpv-bmg-26wx-4sx.gif';
import image0Hwhcewuy88n5vohzImage from '@portfolio-assets/articles/art-direction-with-gatsby-image-and-the-aspect-ratio-bug/0-hwhcewuy88n5vohz.gif';
import siteDemo1Image from '@portfolio-assets/articles/art-direction-with-gatsby-image-and-the-aspect-ratio-bug/site-demo-1.gif';

import type { ArticleContent } from './article.types';

/** Generated from the old site's `src/articles/art-direction-with-gatsby-image-&-the-aspect-ratio-bug.md` (0ab96aa). */
export const artDirectionWithGatsbyImageAndTheAspectRatioBug = {
  body: [
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "I'll be real; when I first entered the Gatsby ecosystem and tried to load my first image, I was like '",
        },
        {
          kind: 'emphasis',
          text: "whaaaaaaat?'",
        },
        {
          kind: 'text',
          text: '. And if I was that befuddled trying to load a single picture, how in the world was I going to wrangle Gatsby Image into handling fluid art-directed images, compression, and formatting with broad support?',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In an unexpected word--easily(',
        },
        {
          kind: 'emphasis',
          text: 'ish',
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
          text: 'In a lot more words...',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Gatsby Image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "The web would be trash without pictures but it's also trash whenever those pictures take....way.....too......long to load. Enter ",
        },
        {
          href: 'https://www.gatsbyjs.org/packages/gatsby-image/',
          kind: 'link',
          label: 'Gatsby Image',
        },
        {
          kind: 'text',
          text: ', an incredibly powerful plugin for optimizing and serving your images.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: '**',
        },
        {
          kind: 'emphasis',
          text: 'Note:',
        },
        {
          kind: 'text',
          text: '*',
        },
        {
          kind: 'emphasis',
          text: "I won't be going into much detail of getting started with Gatsby Image so if you're brand new to it, I would recommend the",
        },
        {
          kind: 'text',
          text: ' ',
        },
        {
          href: 'https://www.gatsbyjs.org/packages/gatsby-image/#install',
          kind: 'link',
          label: 'official\ndocs',
        },
        {
          kind: 'text',
          text: ' *first to gain a base understanding on installation and getting started.*',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'After I got my head around using the (surprisingly fun) GraphQl UI to construct my image queries, I found myself playing with a lot of features and experimenting with what I could do and how I could apply it to my most recent project. Once I felt more familiar with the process, I defined the requirements for my primary header image and set off to construct my query.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: 'The Requirements',
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              kind: 'text',
              text: 'I needed different images at different widths--art direction',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'I needed to serve ',
            },
            {
              kind: 'code',
              text: 'webp',
            },
            {
              kind: 'text',
              text: ' images for better performance with fallbacks',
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
          text: '@@IMAGE|./src/assets/articles/gatsby-art-direction/site-header-1.jpeg|Daniel Yuschick in Hang En Cave, taken by @nome_sapien|@@',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Art Direction',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Because my primary image was wide and short, it looked good on large displays, but on smaller screens, it became too compressed and indistinguishable. So I made several different versions, each one cropped tighter than the last, so as displays narrowed, the image aspect ratio adapted.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'I ended up with five images with px dimensions and (aspect ratios) as follows:',
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              kind: 'text',
              text: '2500 x 999 (2.5:1)',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: '2000 x 888 (2.25:1)',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: '1500 x 666 🤘 (2.25:1)',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: '1000 x 571 (1.75:1)',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: '500 x 333 (1.5:1)',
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
          text: "I opened Gatsby's GraphQl UI and began constructing my query. I started by querying a single image.",
        },
      ],
    },
    {
      code: `query HeaderImageQuery {
  file(relativePath: {eq: "header-500.jpg"}) {
    childImageSharp {
      fluid(**maxWidth: 500**) {
        aspectRatio
        base64
        sizes
        src
        srcSet
      }
    }
  }
}`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This is a standard ',
        },
        {
          kind: 'code',
          text: 'file',
        },
        {
          kind: 'text',
          text: ' query which selects ',
        },
        {
          kind: 'code',
          text: 'header-500.jpg',
        },
        {
          kind: 'text',
          text: '. Additionally, it tells Gatsby Image to treat the photo as ',
        },
        {
          kind: 'code',
          text: 'fluid',
        },
        {
          kind: 'text',
          text: ' with a ',
        },
        {
          kind: 'code',
          text: 'maxWidth',
        },
        {
          kind: 'text',
          text: ' of ',
        },
        {
          kind: 'code',
          text: '500',
        },
        {
          kind: 'text',
          text: "px. When this photo is ultimately rendered Gatsby Image will place it inside a container and use the image's aspect ratio to size the container, ensuring it scales smoothly without distortion. You can read about this practice ",
        },
        {
          href: 'https://css-tricks.com/aspect-ratio-boxes/',
          kind: 'link',
          label: 'here',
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
          text: 'Now, I needed to expand this query to include the other versions of my header image. To do that, I created an object query and assigned a key to each ',
        },
        {
          kind: 'code',
          text: 'file',
        },
        {
          kind: 'text',
          text: ' request.',
        },
      ],
    },
    {
      code: `query HeaderImageQuery {
  img500: file(relativePath: {eq: "header-500.jpg"}) {
    childImageSharp {
      fluid(maxWidth: 500) {
        aspectRatio
        base64
        sizes
        src
        srcSet
      }
    }
  }
  img1000: file(relativePath: {eq: "header-1000.jpg"}) {
    childImageSharp {
      fluid(maxWidth: 1000) {
        aspectRatio
        base64
        sizes
        src
        srcSet
      }
    }
  }
  *...repeat for the remaining images*
}`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'After testing this query in the GraphQl UI, it was time to bring it into my codebase which is where I could address one of my requirements--formatting the images to ',
        },
        {
          kind: 'code',
          text: 'webp',
        },
        {
          kind: 'text',
          text: " with a fallback where the filetype isn't supported.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'I did this by using the ',
        },
        {
          kind: 'code',
          text: 'GatsbyImageSharpFluid_withWebp',
        },
        {
          kind: 'text',
          text: ' ',
        },
        {
          href: 'https://www.gatsbyjs.org/packages/gatsby-image/#fragments',
          kind: 'link',
          label: 'query fragment',
        },
        {
          kind: 'text',
          text: ' provided by Gatsby Image. This query will now optimize the base ',
        },
        {
          kind: 'code',
          text: 'jpg',
        },
        {
          kind: 'text',
          text: 's but also create ',
        },
        {
          kind: 'code',
          text: 'webp',
        },
        {
          kind: 'text',
          text: ' versions on build. Because not all browsers support ',
        },
        {
          kind: 'code',
          text: 'webp',
        },
        {
          kind: 'text',
          text: ' we need the ',
        },
        {
          kind: 'code',
          text: 'jpg',
        },
        {
          kind: 'text',
          text: 's available as fallbacks. These will come into play in a moment when we render the images.',
        },
      ],
    },
    {
      code: `import { useStaticQuery, graphql } from "gatsby"

const Header: React.FunctionComponent = () => {
  **const data = useStaticQuery(graphql\`**
    query HeaderImageQuery {
      img500: file(relativePath: {eq: "header-500.jpg"}) {
        childImageSharp {
          fluid(maxWidth: 500) {
            ...GatsbyImageSharpFluid_withWebp
            aspectRatio
            base64
            sizes
            src
            srcSet
          }
        }
      }
      *...repeat for the remaining images*
    }
  \`)
  *...other component stuff we'll get to*
}`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'After this query executes, the ',
        },
        {
          kind: 'code',
          text: 'data',
        },
        {
          kind: 'text',
          text: ' variable looks something like this:',
        },
      ],
    },
    {
      code: `const data = {
  img500: { ... },
  img1000: { ... },
  img1500: { ... },
  img2000: { ... },
  img2500: { ... },
}`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Typically, whenever querying a single fluid image, the data would be passed into the Gatsby Image ',
        },
        {
          kind: 'code',
          text: 'Img',
        },
        {
          kind: 'text',
          text: ' component as is.',
        },
      ],
    },
    {
      code: `import Img from 'gatsby-image';

<Img fluid={data.node.childImageSharp.fluid} alt="Single image" />;`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "But in this case, I've queried five images and, as a result, can't pass the ",
        },
        {
          kind: 'code',
          text: 'data',
        },
        {
          kind: 'text',
          text: ' object to the ',
        },
        {
          kind: 'code',
          text: 'Img',
        },
        {
          kind: 'text',
          text: ' component the same way. Instead, I have to use the ',
        },
        {
          kind: 'code',
          text: 'data',
        },
        {
          kind: 'text',
          text: ' object to build a ',
        },
        {
          kind: 'code',
          text: 'sources',
        },
        {
          kind: 'text',
          text: ' array and ',
        },
        {
          kind: 'emphasis',
          text: 'that',
        },
        {
          kind: 'text',
          text: " is what we'll pass into the component.",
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
          text: 'sources',
        },
        {
          kind: 'text',
          text: ' array contains an object for each queried image which contains the ',
        },
        {
          kind: 'code',
          text: 'childImageSharp.fluid',
        },
        {
          kind: 'text',
          text: ' data, as seen above, and a ',
        },
        {
          kind: 'code',
          text: 'media',
        },
        {
          kind: 'text',
          text: ' query to determine when the image should be used.',
        },
      ],
    },
    {
      code: `const sources = [
  {
    ...data.img500.childImageSharp.fluid,
    media: '(max-width: 500px)'
  },
  *...repeat for the remaining images
*]`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "If you're familiar with writing CSS media queries, that should make some sense. If not, what I'm doing in the code snippet above is saying '",
        },
        {
          kind: 'emphasis',
          text: 'use the img500 query data whenever the display width is 500px or smaller',
        },
        {
          kind: 'text',
          text: "'.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Once I created the ',
        },
        {
          kind: 'code',
          text: 'sources',
        },
        {
          kind: 'text',
          text: ' array, I could pass it to the ',
        },
        {
          kind: 'code',
          text: 'Img',
        },
        {
          kind: 'text',
          text: ' component.',
        },
      ],
    },
    {
      code: `import Img from "gatsby-image"

const sources = [
  {
    ...data.img500.childImageSharp.fluid,
    media: '(max-width: 500px)'
  },
  *...repeat for the remaining images
*]

return (
  <Img
    sources={sources}
    fluid={sources}
    alt="Daniel Yuschick by @nome_sapien"
  />
)`,
      kind: 'code',
      language: 'js',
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
          text: 'Img',
        },
        {
          kind: 'text',
          text: ' component will render HTML ',
        },
        {
          kind: 'code',
          text: 'picture',
        },
        {
          kind: 'text',
          text: ' elements containing the source data for all of the freshly-optimized-and-formatted images. This includes the ',
        },
        {
          kind: 'code',
          text: 'jpg',
        },
        {
          kind: 'text',
          text: 's as well as the ',
        },
        {
          kind: 'code',
          text: 'webp',
        },
        {
          kind: 'text',
          text: ' images, allowing browsers to display ',
        },
        {
          kind: 'code',
          text: 'webp',
        },
        {
          kind: 'text',
          text: ' where supported and the ',
        },
        {
          kind: 'code',
          text: 'jpg',
        },
        {
          kind: 'text',
          text: ' otherwise.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'I rushed to scientifically test this by dragging my browser window from large to small and back again to watch the header image scale and adjust smoothly.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Only it didn't.",
        },
      ],
    },
    {
      image: {
        alt: 'Deandre Jordan of the Los Angeles Clippers exclaiming "What the fuck"',
        src: image0FpvBmg26wx4sxImage,
      },
      kind: 'image',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Gatsby Image Aspect Ratio Bug',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Don't worry, I also found it dry that I spent time mentioning image aspect ratios earlier. But it led us here.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'You see, whenever building the ',
        },
        {
          kind: 'code',
          text: 'sources',
        },
        {
          kind: 'text',
          text: ' array, Gatsby Image takes the aspect ratio of the first image and ignores the others. This is important because when displaying ',
        },
        {
          kind: 'code',
          text: 'fluid',
        },
        {
          kind: 'text',
          text: ' images, Gatsby Image uses the aspect ratio to size the wrapper. So if the aspect ratio is off, so is the scale and appearance of the fluid image.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'So whenever I put ',
        },
        {
          kind: 'code',
          text: 'img500',
        },
        {
          kind: 'text',
          text: ' at the beginning of my array, the header looked great on mobile but far too large on desktop. Whenever I put ',
        },
        {
          kind: 'code',
          text: 'img2500',
        },
        {
          kind: 'text',
          text: ' first, the header looked perfect at full size but far too small on mobile. It was like ',
        },
        {
          kind: 'emphasis',
          text: 'Goldilocks and the Three Bears',
        },
        {
          kind: 'text',
          text: ' except I never threw F-bombs so liberally at porridge.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Resolving this issue took a little CSS brute force.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'We need to select the ',
        },
        {
          kind: 'code',
          text: 'div',
        },
        {
          kind: 'text',
          text: ' element Gatsby Image uses to size our images and update its ',
        },
        {
          kind: 'code',
          text: 'padding-bottom',
        },
        {
          kind: 'text',
          text: " value manually. Luckily, despite Gatsby Image only using the first image's aspect ratio, our query returns the value for each image queried. Those values, or in my case, the ",
        },
        {
          kind: 'code',
          text: 'sources',
        },
        {
          kind: 'text',
          text: ' array itself, can be used to create CSS rules to overwrite the incorrect ',
        },
        {
          kind: 'code',
          text: 'padding-bottom',
        },
        {
          kind: 'text',
          text: ' values calculated by Gatsby Image.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'emphasis',
          text: 'Note, I am using',
        },
        {
          kind: 'text',
          text: ' ',
        },
        {
          href: 'https://styled-components.com/',
          kind: 'link',
          label: 'Styled Components',
        },
        {
          kind: 'text',
          text: ' ',
        },
        {
          kind: 'emphasis',
          text: "so the syntax may not be what you're using but the premise remains the same--use the aspect ratios returned in the query to define new CSS rules at specific breakpoints.",
        },
      ],
    },
    {
      code: `const ResponsiveImage = styled(Img)\`
    > div:first-child {
        @media (max-width: 500px) {
            padding-bottom: \${(props) => \`\${100 / props.sources[0].aspectRatio}% !important\`};
        }
        @media (min-width: 501px) and (max-width: 1000px) {
            padding-bottom: \${(props) => \`\${100 / props.sources[1].aspectRatio}% !important\`};
        }
    }
\`;`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Now, I know, I'm using ",
        },
        {
          kind: 'code',
          text: '!important',
        },
        {
          kind: 'text',
          text: '. Gross. But in this case we need it to override the specificity of the directly-applied values from Gatsby Image.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With these styles in place, I returned to my browser, held my breathe, and resized the window.',
        },
      ],
    },
    {
      image: {
        alt: 'Window resizing to demonstrate aspect ratio fix',
        src: siteDemo1Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'From the gif above you can see at smaller widths, the header image is cropped more tightly to retain height and focus while at larger widths, it has a wider aspect ratio to keep the height from filling the entire viewport and the image from distorting.',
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
          text: "Let's return to my original requirements and see how Gatsby Image addressed them.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: '✅ I needed different images at different widths--art direction',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Using Gatsby's GraphQl UI, I was able to create an object of fluid image queries for each image I wanted to display. I passed that response into Gatsby Image's ",
        },
        {
          kind: 'code',
          text: 'Img',
        },
        {
          kind: 'text',
          text: ' component and then resolved the aspect ratio bug with CSS.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'strong',
          text: '✅ I needed to serve',
        },
        {
          kind: 'text',
          text: ' ',
        },
        {
          kind: 'code',
          text: '**webp**',
        },
        {
          kind: 'text',
          text: ' ',
        },
        {
          kind: 'strong',
          text: 'images for better performance with fallbacks',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'By including the ',
        },
        {
          kind: 'code',
          text: 'GatsbyImageSharpFluid_withWebp',
        },
        {
          kind: 'text',
          text: ' query fragment from Gatsby Image, my images were formatted to ',
        },
        {
          kind: 'code',
          text: 'webp',
        },
        {
          kind: 'text',
          text: ' at build time with fallback ',
        },
        {
          kind: 'code',
          text: 'jpg',
        },
        {
          kind: 'text',
          text: 's optimized and ready to display if needed.',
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
          text: "Set aside the bug with aspect ratios, which isn't going to be an issue for everyone, I found this process to be much more convenient than I first expected. Gatsby Image has left me impressed and with a sense of wielding immense power.",
        },
      ],
    },
    {
      image: {
        alt: 'Doom Guy wields all the power.',
        src: image0Hwhcewuy88n5vohzImage,
      },
      kind: 'image',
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
              href: 'https://www.gatsbyjs.org/packages/gatsby-image/',
              kind: 'link',
              label: 'Gatsby Image',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://www.gatsbyjs.org/packages/gatsby-image/#art-directing-multiple-images',
              kind: 'link',
              label: 'Gatsby Image Art Direction',
            },
          ],
        },
        {
          text: [
            {
              href: 'https://github.com/gatsbyjs/gatsby/issues/15189',
              kind: 'link',
              label:
                "GitHub Issue: Gatsby Image doesn't support different aspect ratios",
            },
          ],
        },
      ],
      kind: 'list',
      ordered: false,
    },
  ],
  date: '2020-05-04',
  slug: 'art-direction-with-gatsby-image-and-the-aspect-ratio-bug',
  summary:
    'How in the world was I going to wrangle Gatsby Image into handling fluid art-directed images, compression, and formatting with broad support? In a word: easily(ish).',
  title: 'Art Direction with Gatsby Image & the Aspect Ratio Bug',
} satisfies ArticleContent;
