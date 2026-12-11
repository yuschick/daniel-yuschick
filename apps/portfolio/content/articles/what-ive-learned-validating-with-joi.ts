import type { ArticleContent } from './article.types';

/** Generated from the old site's `src/articles/what-ive-learned-validating-with-joi.md` (0ab96aa). */
export const whatIveLearnedValidatingWithJoi = {
  body: [
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "I'll be honest, despite all of my experience as a front-end developer I haven't had a lot of projects that dealt heavily with forms and data. Form validation was just something I never really had to work with much. My most recent project, however, is entirely form- and data-driven and I needed a way to easily handle front-end validation. For this, I turned to ",
        },
        {
          href: 'https://github.com/hapijs/joi',
          kind: 'link',
          label: 'Joi',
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
          text: "Joi is a validation library that allows you to build schemas to validate JavaScript objects. And what that generally means to me is Joi provides methods to easily validate common data types, such as e-mail addresses and phone numbers. But I've also learned that it allows you to easily validate less common data and complex data structures.",
        },
      ],
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: "And it was here, in Joi's simplification of complex validation, where I found the urge to share what I've learned.",
          },
        ],
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Setting Up',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'For this project, which consisted of React, Redux, and TypeScript, the validation needed to occur on the front end in the browser. Because of this I leveraged both Joi and ',
        },
        {
          href: 'https://github.com/jeffbski/joi-browser',
          kind: 'link',
          label: 'Joi-Browser',
        },
        {
          kind: 'text',
          text: '.',
        },
      ],
    },
    {
      code: 'yarn add joi --dev && yarn add joi-browser --dev',
      kind: 'code',
      language: 'bash',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With the libraries installed Joi can be imported into your validation file and the writing of schemas can begin.',
        },
      ],
    },
    {
      code: "import * as Joi from 'joi-browser';",
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When validating with Joi, two pieces of data are needed:',
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              kind: 'text',
              text: 'The data object to validate',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'The Joi schema',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: true,
    },
    {
      code: 'Joi.validate(data, schema, [options]);',
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "An optional third argument could be supplied to customise the validation behaviour but I won't be covering that in this post.",
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'The Basics',
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Validating Strings',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "This particular project consisted of multiple forms with general information fields --- the user's name, address, e-mail, and phone number. These fields are pretty straight forward and quite fittingly so is the validation.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Let's take a look at an example of some data:",
        },
      ],
    },
    {
      code: `const data = {
    name: 'Sydney Prescott',
    address: '1996 Woodsboro Ln',
    email: 'sydney.prescott@woodsborocc.edu',
    phone: '2135551997',
};`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "With this general data structure, we can begin writing our Joi schema for validation. Let's begin with the strings.",
        },
      ],
    },
    {
      code: `const schema = Joi.object().keys({
    name: Joi.string().required(),
    address: Joi.string().required(),
    email: Joi.string().email().required(),
});`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "One thing I really like about Joi is how it reads. From the schema above it is pretty clear to see what we're expecting of each property. Additionally, by adding the ",
        },
        {
          kind: 'code',
          text: 'required()',
        },
        {
          kind: 'text',
          text: ' method we can quickly organise important data while being able to double up on the ',
        },
        {
          kind: 'code',
          text: 'required',
        },
        {
          kind: 'text',
          text: ' property on form fields themselves for extra security.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "The address field, however, required additional consideration. While living in the States I didn't think much about additional characters outside of our alphabet. Having moved to Finland, though, made me realise that I must now account for values that have characters such as ",
        },
        {
          kind: 'code',
          text: 'Ää',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'Öö',
        },
        {
          kind: 'text',
          text: '. Luckily, Joi provides additional ways to support such circumstances.',
        },
      ],
    },
    {
      code: `address: Joi.string()
    .trim()
    .regex(/^[a-z\\d\\s\\-\\.\\,]*$/i)
    .max(100)
    .required();`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The schema above introduces a couple nice options. First, the ',
        },
        {
          kind: 'code',
          text: 'trim()',
        },
        {
          kind: 'text',
          text: ' method will remove any trailing spaces from the value. The ',
        },
        {
          kind: 'code',
          text: 'max()',
        },
        {
          kind: 'text',
          text: ' method is also used to limit the length of the value to 100 characters.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "But the primary method I'd like to draw attention to here is ",
        },
        {
          kind: 'code',
          text: 'regex()',
        },
        {
          kind: 'text',
          text: '. This method allows greater control over what values are supported --- virtually extending the default ',
        },
        {
          kind: 'code',
          text: 'string()',
        },
        {
          kind: 'text',
          text: ' validation and adding custom behaviour on top.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "If you had noticed, our data object stores the phone number as a string. Let's see how we can leverage the ",
        },
        {
          kind: 'code',
          text: 'regex()',
        },
        {
          kind: 'text',
          text: ' method in our schema for this case.',
        },
      ],
    },
    {
      code: `phone: Joi.string()
    .trim()
    .regex(/^[0-9]{7,10}$/)
    .required();`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'By using the ',
        },
        {
          kind: 'code',
          text: 'regex()',
        },
        {
          kind: 'text',
          text: ' method here, we can validate the string to ensure its value is 7--10 characters all of which fall between 0 and 9.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "But you won't always be storing phone numbers as strings. Eventually, validation for number fields will need to written and Joi makes this just as direct.",
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'Validating Numbers',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Let's look at the following example data:",
        },
      ],
    },
    {
      code: `const data = {
    salary: 48000,
    age: 30,
};`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Assuming we're looking for users between the ages of 18 and 65 our schema could look like the following:",
        },
      ],
    },
    {
      code: `const schema = Joi.object().keys({
    salary: Joi.number().required(),
    age: Joi.number().min(18).max(65).required(),
});`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Again, the readability of Joi is a big selling point as the use of the ',
        },
        {
          kind: 'code',
          text: 'min()',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'max()',
        },
        {
          kind: 'text',
          text: " methods quickly convey how we're validating our data.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "However, we won't always have such defined ranges like 18 and 65. So how can data be validated against other data values?",
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Validate Against Data References',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "In this particular project, which deals with applying for a loan, the user is asked to specify both their total wealth as well as their total savings and investments. Because a person's savings is part of their total wealth, the ",
        },
        {
          kind: 'code',
          text: 'savings',
        },
        {
          kind: 'text',
          text: ' field should never be greater than the ',
        },
        {
          kind: 'code',
          text: 'totalWealth',
        },
        {
          kind: 'text',
          text: " value. But since we won't know those values until the time of validation, Joi provides the ",
        },
        {
          kind: 'code',
          text: 'ref()',
        },
        {
          kind: 'text',
          text: ' method for situations exactly like this.',
        },
      ],
    },
    {
      code: `const data = {
    totalWealth: 5000,
    savings: 10000,
};

const schema = Joi.object().keys({
    totalWealth: Joi.number().required(),
    savings: Joi.number().max(Joi.ref('totalWealth')).required(),
});`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Inside of the ',
        },
        {
          kind: 'code',
          text: 'max()',
        },
        {
          kind: 'text',
          text: ' method the value of ',
        },
        {
          kind: 'code',
          text: 'totalWealth',
        },
        {
          kind: 'text',
          text: " is referenced by using Joi's ",
        },
        {
          kind: 'code',
          text: 'ref()',
        },
        {
          kind: 'text',
          text: ' method and passing in the key of the target field. With this schema our ',
        },
        {
          kind: 'code',
          text: 'data',
        },
        {
          kind: 'text',
          text: ' object would error.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Conditional Validation',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'There\'s a fair chance you\'ve either used or built a form with conditional fields. For example, why show the user fields concerning credit card debt if the user selected "No" to owning any credit cards? Our validation should follow the same logic --- only validate certain fields when other criteria is met.',
        },
      ],
    },
    {
      code: `const data = {
    hasCreditCards: true,
    creditCardDebt: 750,
    creditCardMonthlyPayment: 75,
};`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "With the data model above and understanding our need for conditional validation, let's look at our Joi schema.",
        },
      ],
    },
    {
      code: `const schema = Joi.object().keys({
    hasCreditCards: Joi.bool().required,
    creditCardDebt: Joi.number().when('hasCreditCards', {
        is: true,
        then: Joi.number().min(0).required(),
    }),
    creditCardMonthlyPayment: Joi.number().when('hasCreditCards', {
        is: true,
        then: Joi.number().min(0).required(),
    }),
});`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In this example, the ',
        },
        {
          kind: 'code',
          text: 'when()',
        },
        {
          kind: 'text',
          text: ' method is leveraged. Again, Joi reads quite clearly --- when ',
        },
        {
          kind: 'code',
          text: 'hasCreditCards',
        },
        {
          kind: 'text',
          text: ' is ',
        },
        {
          kind: 'code',
          text: 'true',
        },
        {
          kind: 'text',
          text: ' then validate using the following schema.',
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
          text: "But let's say we wanted to expand our data model to include an array of credit card objects, all containing their own individual values.",
        },
      ],
    },
    {
      code: `const data = {
    hasCreditCards: true,
    allCreditCards: [
        {
            type: 'Visa',
            balance: 250,
            payment: 25,
        },
        {
            type: 'Discover',
            balance: 1200,
            payment: 100,
        },
    ],
};`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In this case, we have an array with a variable number of objects that we need to validate only if the user ',
        },
        {
          kind: 'code',
          text: 'hasCreditCards',
        },
        {
          kind: 'text',
          text: ". Let's start with what we know:",
        },
      ],
    },
    {
      code: `const schema = Joi.object().keys({
  hasCreditCards: Joi.bool().required(),
  allCreditCards: Joi.array().when('hasCreditCards', {
    is: true,
    then: ...
  }
});`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Again, using the ',
        },
        {
          kind: 'code',
          text: 'when()',
        },
        {
          kind: 'text',
          text: ' method, we can conditionally validate the ',
        },
        {
          kind: 'code',
          text: 'allCreditCards',
        },
        {
          kind: 'text',
          text: ' array. The next step is to validate the individual properties of each object within the array.',
        },
      ],
    },
    {
      code: `then: Joi.array().items({
    type: Joi.string().required(),
    balance: Joi.number().required(),
    payment: Joi.number().required(),
});`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'By using the ',
        },
        {
          kind: 'code',
          text: 'items()',
        },
        {
          kind: 'text',
          text: ' method, we define the contents of the array. In this specific case, the items are an object but this method can support any combination of comma-separated Joi schemas.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'For example, if our array would only contain a required string and an optional number our schema could look like this:',
        },
      ],
    },
    {
      code: 'Joi.array().items(Joi.string().required(), Joi.number());',
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'divider',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Back to our original credit card example, though. Let's say we want to have more control over which credit card providers are supported. For example, my Discover card isn 't accepted anywhere in Finland (like literally, anywhere!). So how could we write our validation to include and/or exclude particular values?",
        },
      ],
    },
    {
      code: `then: Joi.array().items({
    type: Joi.string().valid(['Visa', 'Mastercard']).invalid('Discover').required(),
    balance: Joi.number().required(),
    payment: Joi.number().required(),
});`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'By using the ',
        },
        {
          kind: 'code',
          text: 'valid()',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'invalid()',
        },
        {
          kind: 'text',
          text: ' methods greater control can be applied to the validation. This can be nicely paired with ',
        },
        {
          kind: 'code',
          text: 'enum',
        },
        {
          kind: 'text',
          text: ' values as well.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Now, for it all together.',
        },
      ],
    },
    {
      code: `const schema = Joi.object().keys({
    hasCreditCards: Joi.bool().required(),
    allCreditCards: Joi.array().when('hasCreditCards', {
        is: true,
        then: Joi.array().items({
            type: Joi.string().valid(['Visa', 'Mastercard']).invalid('Discover').required(),
            balance: Joi.number().required(),
            payment: Joi.number().required(),
        }),
    }),
});`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Cue the record scratch but yet again I love how quickly this can be read and understood. My hat goes off to the work done with the naming within Joi.',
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
          text: "Joi is capable of doing so much more than what I've covered here and luckily, their documentation (",
        },
        {
          href: 'https://github.com/hapijs/joi/blob/v13.1.2/API.md',
          kind: 'link',
          label: 'found here',
        },
        {
          kind: 'text',
          text: ') is terrific. I feel this project has given me a great crash course on validation and using Joi to do some things that would otherwise be quite challenging.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Well done, Joi.',
        },
      ],
    },
  ],
  date: '2018-03-24',
  slug: 'what-ive-learned-validating-with-joi',
  summary:
    'My most recent project is entirely form- and data-driven, and I needed a way to easily handle some complex frontend validation. For this, I turned to Joi.',
  title: "What I've Learned Validating with Joi",
} satisfies ArticleContent;
