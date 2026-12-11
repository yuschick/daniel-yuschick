import errorOutput1Image from '@portfolio-assets/articles/building-custom-and-localized-error-messages-with-joi/error-output-1.png';
import errorOutput2Image from '@portfolio-assets/articles/building-custom-and-localized-error-messages-with-joi/error-output-2.png';

import type { ArticleContent } from './article.types';

/** Generated from the old site's `src/articles/building-custom-&-localised-error-messages-with-joi.md` (0ab96aa). */
export const buildingCustomAndLocalizedErrorMessagesWithJoi = {
  body: [
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In my previous article, ',
        },
        {
          href: '/articles/what-ive-learned-validating-with-joi/',
          kind: 'link',
          label: "What I've Learned Validating with Joi",
        },
        {
          kind: 'text',
          text: ', I detailed general form validation that plays to the strengths of Joi in my latest project. But an area of weakness in the library is one I had set out to tackle since - displaying custom internationalisation (i18n) error messages.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'First, there are libraries like ',
        },
        {
          href: 'https://github.com/dialexa/relish',
          kind: 'link',
          label: 'Relish',
        },
        {
          kind: 'text',
          text: " that help address this issue but I believed there was a solution without bringing in another library. I set out to rewrite the project's validation from scratch for two reasons; 1) to simplify logic that was becoming a challenge to scale and 2) gain a deeper understanding of Joi and how it can be used.",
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
          text: "So where do you even start? I started with the most minimalist approach that mimicked the project's current implementation. I wanted to validate one small piece of data to create an error so I could review the raw data returned from Joi.",
        },
      ],
    },
    {
      code: `import * as Joi from 'joi-browser';

const data = {
    age: 18,
};

const schema = {
    age: Joi.number().min(21),
};

console.dir(Joi.validate(data, schema));`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When that validation failed, Joi returned an object with four properties, ',
        },
        {
          kind: 'code',
          text: 'catch',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          kind: 'code',
          text: 'error',
        },
        {
          kind: 'text',
          text: ', ',
        },
        {
          kind: 'code',
          text: 'then',
        },
        {
          kind: 'text',
          text: ', and ',
        },
        {
          kind: 'code',
          text: 'value',
        },
        {
          kind: 'text',
          text: '. The two important properties here are ',
        },
        {
          kind: 'code',
          text: 'error',
        },
        {
          kind: 'text',
          text: ', which contains all the relevant error data, and ',
        },
        {
          kind: 'code',
          text: 'value',
        },
        {
          kind: 'text',
          text: ", which contains the original data source. That's good to verify that the data you're validating is what you're expecting. We will focus on the ",
        },
        {
          kind: 'code',
          text: 'error',
        },
        {
          kind: 'text',
          text: ' object though.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'When you expand the ',
        },
        {
          kind: 'code',
          text: 'error',
        },
        {
          kind: 'text',
          text: ' object you find a few more properties but we will focus immediately on ',
        },
        {
          kind: 'code',
          text: 'details',
        },
        {
          kind: 'text',
          text: ', an array containing each individual error object.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Let's dig into the ",
        },
        {
          kind: 'code',
          text: 'details',
        },
        {
          kind: 'text',
          text: ' error object from the validation above.',
        },
      ],
    },
    {
      image: {
        alt: 'Raw error object returned from Joi',
        src: errorOutput1Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The object contains a lot of great information. It may not all be useful to us ',
        },
        {
          kind: 'emphasis',
          text: 'yet',
        },
        {
          kind: 'text',
          text: ' but we will soon convert this into data that we can use to achieve our goal of custom i18n error messages.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'So what data will be useful for us? Ultimately, what do we need to achieve our goal? The target data I sketched out looked like this:',
        },
      ],
    },
    {
      code: `{
  type: what type of error was thrown?,
  field: what field has the error?,
  errorMsg: what error message is shown?
}`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'I wrote that structure down and sought out to build that with the data provided by Joi.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'How do we build each property?',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Type',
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
          text: 'type',
        },
        {
          kind: 'text',
          text: ' property provided by Joi is vitally important. In the example above it returns ',
        },
        {
          kind: 'code',
          text: 'number.min',
        },
        {
          kind: 'text',
          text: ' which is the validation method that caused the error. The ',
        },
        {
          kind: 'code',
          text: 'type',
        },
        {
          kind: 'text',
          text: ' sent back from Joi directly relates to the error-causing method and, most importantly, is consistent based on the method names.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With this information we can begin to target messages. For example, when there is a ',
        },
        {
          kind: 'code',
          text: 'number.min',
        },
        {
          kind: 'text',
          text: ' error ',
        },
        {
          kind: 'code',
          text: 'type',
        },
        {
          kind: 'text',
          text: ' we could return a message like ',
        },
        {
          kind: 'emphasis',
          text: '"Sorry, you must be at least 21 to enter."',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'But what if there is a field later in the app that requires the user to earn at least $500/month.',
        },
      ],
    },
    {
      code: `const data = {
    income: 100,
};

const schema = {
    income: Joi.number().min(500),
};`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "When that data is validated it'll also return a ",
        },
        {
          kind: 'code',
          text: 'number.min',
        },
        {
          kind: 'text',
          text: ' error type which would result in the same ',
        },
        {
          kind: 'emphasis',
          text: '"Sorry, you must be at least 21 to enter."',
        },
        {
          kind: 'text',
          text: " That's not what we want. So we need to learn how to target the specific field next.",
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Path',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'To create the error messages I would need to know for which field the error occurred. In order to do that I had to better understand the ',
        },
        {
          kind: 'code',
          text: 'path',
        },
        {
          kind: 'text',
          text: ' property. This property returns the steps taken within the ',
        },
        {
          kind: 'code',
          text: 'schema',
        },
        {
          kind: 'text',
          text: '. In our ',
        },
        {
          kind: 'code',
          text: 'schema',
        },
        {
          kind: 'text',
          text: ' above, we only had one level which results in what we see, ',
        },
        {
          kind: 'code',
          text: "['age']",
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
          text: "But let's modify our earlier example to demonstrate how the ",
        },
        {
          kind: 'code',
          text: 'path',
        },
        {
          kind: 'text',
          text: ' is generated.',
        },
      ],
    },
    {
      code: `const data = {
    customer: {
        income: 100,
    },
};

const schema = {
    customer: {
        income: Joi.number().min(500),
    },
};`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'By updating our structures this error now returns a new ',
        },
        {
          kind: 'code',
          text: 'path',
        },
        {
          kind: 'text',
          text: ' value.',
        },
      ],
    },
    {
      code: "path: ['customer', 'income'];",
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Ultimately, the value of the ',
        },
        {
          kind: 'code',
          text: 'path',
        },
        {
          kind: 'text',
          text: ' property will be used to determine which field has an error. The ',
        },
        {
          kind: 'code',
          text: 'path',
        },
        {
          kind: 'text',
          text: ' value could be mapped to be useful to us.',
        },
      ],
    },
    {
      code: "const field = path.join('_');",
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'quote',
      paragraphs: [
        [
          {
            kind: 'text',
            text: 'Also note that if your schema does not have any named properties, the ',
          },
          {
            kind: 'code',
            text: 'path',
          },
          {
            kind: 'text',
            text: ' property will be null.',
          },
        ],
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "If you're certain you won't have any conflicting property names anywhere in the ",
        },
        {
          kind: 'code',
          text: 'data',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'schema',
        },
        {
          kind: 'text',
          text: ', you could get by with mapping only the last value of the ',
        },
        {
          kind: 'code',
          text: 'path',
        },
        {
          kind: 'text',
          text: ' array. I prefer to ',
        },
        {
          kind: 'code',
          text: 'join',
        },
        {
          kind: 'text',
          text: ' because, personally, I have to handle validating an array with a variable number of objects.',
        },
      ],
    },
    {
      code: `const data = {
    movies: [
        { title: 'Halloween', year: 1978 },
        { title: 'The Shining', year: 1980 },
        { title: 'Sleepaway Camp', year: 1983 },
    ],
};

const schema = {
    movies: Joi.array().items({
        title: Joi.string(),
        year: Joi.number().max(1979),
    }),
};

console.dir(Joi.validate(data, schema, { abortEarly: false }));`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "In the example above we have three movies listed but we only want movies that were released before the 80's. By default, Joi will escape validation once it hits the first error. To emphasise the point of ",
        },
        {
          kind: 'code',
          text: 'join',
        },
        {
          kind: 'text',
          text: 'ing the ',
        },
        {
          kind: 'code',
          text: 'path',
        },
        {
          kind: 'text',
          text: ' above, we override that functionality by passing in our options object into the ',
        },
        {
          kind: 'code',
          text: 'validate',
        },
        {
          kind: 'text',
          text: ' method.',
        },
      ],
    },
    {
      code: `{
    abortEarly: false;
}`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'The above snippet will return an error object that partially looks like this:',
        },
      ],
    },
    {
      image: {
        alt: 'Error object from Joi demonstrating multiple error paths',
        src: errorOutput2Image,
      },
      kind: 'image',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If you were to always grab the last value of the ',
        },
        {
          kind: 'code',
          text: 'path',
        },
        {
          kind: 'text',
          text: " property to identify the field with the error, you'd have a conflict here as both errors exist on the ",
        },
        {
          kind: 'code',
          text: 'year',
        },
        {
          kind: 'text',
          text: ' field. By ',
        },
        {
          kind: 'code',
          text: 'join',
        },
        {
          kind: 'text',
          text: 'ing the ',
        },
        {
          kind: 'code',
          text: 'path',
        },
        {
          kind: 'text',
          text: ' array, I can still receive unique identifiers based on their array index.',
        },
      ],
    },
    {
      code: `movies_1_year
movies_2_year`,
      kind: 'code',
      language: 'bash',
    },
    {
      kind: 'heading',
      level: 3,
      text: 'So what do we have now?',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Now, we have two pieces of valuable information.',
        },
      ],
    },
    {
      items: [
        {
          text: [
            {
              kind: 'text',
              text: 'We have the error type like ',
            },
            {
              kind: 'code',
              text: 'number.min',
            },
            {
              kind: 'text',
              text: ' or ',
            },
            {
              kind: 'code',
              text: 'number.max',
            },
            {
              kind: 'text',
              text: '.',
            },
          ],
        },
        {
          text: [
            {
              kind: 'text',
              text: 'We have a unique field identifier like ',
            },
            {
              kind: 'code',
              text: 'age',
            },
            {
              kind: 'text',
              text: ' or ',
            },
            {
              kind: 'code',
              text: 'movies_1_year',
            },
            {
              kind: 'text',
              text: '.',
            },
          ],
        },
      ],
      kind: 'list',
      ordered: true,
    },
    {
      code: `{
  type: 'number.min',
  field: 'age',
  errorMsg: what error message is shown?
}`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Next we need to choose the error message based on the previous two pieces of information.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Message',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'While the Joi error object returns a generally suitable error message, our goal is to have messages that we can easily localise and customise. The project where I have implemented this is built on React and translations are handled using ',
        },
        {
          href: 'https://github.com/yahoo/react-intl',
          kind: 'link',
          label: 'React-Intl',
        },
        {
          kind: 'text',
          text: ' so the examples will be based around that format.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'To display a localised message with ',
        },
        {
          kind: 'code',
          text: 'react-intl',
        },
        {
          kind: 'text',
          text: ' I commonly use its ',
        },
        {
          kind: 'code',
          text: 'FormattedMessage',
        },
        {
          kind: 'text',
          text: ' component.',
        },
      ],
    },
    {
      code: `import { FormattedMessage } from 'react-intl';

<FormattedMessage id="app_continue" />;`,
      kind: 'code',
      language: 'jsx',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'From there, the ',
        },
        {
          kind: 'code',
          text: 'FormattedMessage',
        },
        {
          kind: 'text',
          text: " component will search the current locale's ",
        },
        {
          kind: 'code',
          text: 'i18n',
        },
        {
          kind: 'text',
          text: ' file for the key ',
        },
        {
          kind: 'code',
          text: 'app_continue',
        },
        {
          kind: 'text',
          text: ' and return its value such as ',
        },
        {
          kind: 'code',
          text: 'Jatkaa',
        },
        {
          kind: 'text',
          text: ' in Finnish or ',
        },
        {
          kind: 'code',
          text: 'Continue',
        },
        {
          kind: 'text',
          text: ' in English.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'So what we want to get our heads around here is that our ',
        },
        {
          kind: 'code',
          text: 'message',
        },
        {
          kind: 'text',
          text: " property won't be our ",
        },
        {
          kind: 'emphasis',
          text: 'message',
        },
        {
          kind: 'text',
          text: ' but our ',
        },
        {
          kind: 'emphasis',
          text: 'message id',
        },
        {
          kind: 'text',
          text: '. We can (and should) rename the property to communicate that in our error object.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'For the sake of consistency, we need to define a structure to our ',
        },
        {
          kind: 'code',
          text: 'i18n',
        },
        {
          kind: 'text',
          text: " error ids. Let's use the following:",
        },
      ],
    },
    {
      code: 'error.[FIELD].[TYPE]',
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'If we update our mapped object we can see that we now mapped the data that we need.',
        },
      ],
    },
    {
      code: `{
  type: 'number.min',
  field: 'age',
  errorMsgId: \`error.\${field}.\${type}\`
}`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With that mapped object, we now know which field has an error, which type of error it is, and which message id to show.',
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
          text: "Let's take a step back now and review our earlier situation with the ",
        },
        {
          kind: 'code',
          text: 'age',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'income',
        },
        {
          kind: 'text',
          text: ' restriction errors and how our mapped object addresses this.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'In our ',
        },
        {
          kind: 'code',
          text: 'i18n',
        },
        {
          kind: 'text',
          text: ' file we could have the following ',
        },
        {
          kind: 'code',
          text: 'id',
        },
        {
          kind: 'text',
          text: 's:',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "'error.age.number.min': 'You must be 21 to enter.', 'error.income.number.min': 'You must make at least $500/month'",
        },
      ],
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
          text: 'type',
        },
        {
          kind: 'text',
          text: ', the ',
        },
        {
          kind: 'code',
          text: 'path',
        },
        {
          kind: 'text',
          text: ', and building our ',
        },
        {
          kind: 'code',
          text: 'errorMsgId',
        },
        {
          kind: 'text',
          text: ' we can now achieve custom localised error message.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Mapping Our Object',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Okay, so we've covered what we're building and why we're building it. So let's piece it all together by walking through how we can map the Joi error object to our new object.",
        },
      ],
    },
    {
      code: `export const validateData = (data, schema) => {
    const options = { abortEarly: false };
    const errors = Joi.validate(data, schema, options);

    return errors.error ? buildUsefulErrorObject(errors.error.details) : null;
};

const buildUsefulErrorObject = (errors) => {
    const usefulErrors = {};

    errors.map((error) => {
        if (!usefulErrors.hasOwnProperty(error.path.join('_'))) {
            usefulErrors[error.path.join('_')] = {
                type: error.type,
                msg: \`error.\${error.path.join('_')}.\${error.type}\`,
            };
        }
    });

    return usefulErrors;
};`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Whew!',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "That's quite the block of code so let's break it down.",
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'validateData',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This is the main function I call. This accepts the ',
        },
        {
          kind: 'code',
          text: 'data',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'schema',
        },
        {
          kind: 'text',
          text: ' arguments. Nothing crazy happens here as I then send them into ',
        },
        {
          kind: 'code',
          text: 'Joi.validate()',
        },
        {
          kind: 'text',
          text: ' and store the results in the ',
        },
        {
          kind: 'code',
          text: 'errors',
        },
        {
          kind: 'text',
          text: ' constant. If that contains any errors then we go into our mapping process.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: 'buildUsefulErrorObject',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'This is where the magic happens. The function checks to see if the ',
        },
        {
          kind: 'code',
          text: 'usefulErrors',
        },
        {
          kind: 'text',
          text: ' object contains the error key already, if not, it creates it and builds the content. If the key already exists, it skips it which again shows some value in ',
        },
        {
          kind: 'code',
          text: 'join',
        },
        {
          kind: 'text',
          text: 'ing the ',
        },
        {
          kind: 'code',
          text: 'path',
        },
        {
          kind: 'text',
          text: ' names as the field identifier.',
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Using the ',
        },
        {
          kind: 'code',
          text: 'age',
        },
        {
          kind: 'text',
          text: ' and ',
        },
        {
          kind: 'code',
          text: 'income',
        },
        {
          kind: 'text',
          text: " errors from above, let's see how our ",
        },
        {
          kind: 'code',
          text: 'usefulErrors',
        },
        {
          kind: 'text',
          text: ' object would look.',
        },
      ],
    },
    {
      code: `{
  age: {
    type: 'number.min',
    msg: 'error.age.number.min'
  }, {
  income: {
    type: 'number.min',
    msg: 'error.income.number.min'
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
          text: 'Ultimately, this is the object I return back to my app and store in my ',
        },
        {
          kind: 'code',
          text: 'invalidFields',
        },
        {
          kind: 'text',
          text: ' state property.',
        },
      ],
    },
    {
      kind: 'heading',
      level: 2,
      text: 'Displaying the Error Messages',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'With that object stored in the state, it can be used to show error messages in the app with the following methods:',
        },
      ],
    },
    {
      code: `isInvalid(key) {
  return !!this.props.data.invalidFields.hasOwnProperty(key);
}

getErrorLabelKey(key) {
  return this.props.data.invalidFields[key] ?
    this.props.data.invalidFields[key].msg :
    '';
}`,
      kind: 'code',
      language: 'js',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "Using those methods, an error message can be displayed by checking to see if that field's name exists as a key in our ",
        },
        {
          kind: 'code',
          text: 'invalidFields',
        },
        {
          kind: 'text',
          text: ' object (',
        },
        {
          kind: 'code',
          text: 'isInvalid',
        },
        {
          kind: 'text',
          text: ') and then grabbing the correct message (',
        },
        {
          kind: 'code',
          text: 'getErrorLabelKey',
        },
        {
          kind: 'text',
          text: ').',
        },
      ],
    },
    {
      code: `<div className="error-container">
  { this.isInvalid('age') ?
    <FormattedMessage id={this.getErrorLabelKey('age')} /> :
    <span/>;
  }
</div>`,
      kind: 'code',
      language: 'jsx',
    },
    {
      kind: 'divider',
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: "It's not the most direct solution. I understand that. But rewriting my project's validation allowed me to solve the problem of custom localised error messages while gaining a better understanding of Joi. This provides flexibility and the ability to scale as the forms and their validation grow.",
        },
      ],
    },
    {
      kind: 'paragraph',
      text: [
        {
          kind: 'text',
          text: 'Given how frequently I see this issue arise, I am hoping this post can help others dealing with the same challenge.',
        },
      ],
    },
  ],
  date: '2018-05-04',
  slug: 'building-custom-and-localized-error-messages-with-joi',
  summary:
    'Joi does so many things well but falls short in providing custom error messages. Custom and localized errors are not only possible but quite flexible.',
  title: 'Building Custom & Localized Error Messages with Joi',
} satisfies ArticleContent;
