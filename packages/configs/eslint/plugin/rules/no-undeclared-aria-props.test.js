import { typedFilename as filename, typedRuleTester } from '../rule-tester.js';
import { noUndeclaredAriaProps } from './no-undeclared-aria-props.js';

const COMPONENTS = `
  interface TitleProps { children?: string }
  function Title(props: TitleProps) { return null; }
  interface LabeledProps { children?: string; 'aria-label'?: string }
  function Labeled(props: LabeledProps) { return null; }
  type EitherProps = { href: string; 'aria-label'?: string } | { onClick: () => void };
  function Either(props: EitherProps) { return null; }
  function Open(props: Record<string, unknown>) { return null; }
  const Card = { Title };
`;

typedRuleTester.run('no-undeclared-aria-props', noUndeclaredAriaProps, {
  valid: [
    {
      name: 'a native element',
      filename,
      code: `${COMPONENTS} const element = <div aria-label="Close" />;`,
    },
    {
      name: 'a component that declares the attribute',
      filename,
      code: `${COMPONENTS} const element = <Labeled aria-label="Close" />;`,
    },
    {
      name: 'a union with one member that declares it',
      filename,
      code: `${COMPONENTS} const element = <Either href="/" aria-label="Home" />;`,
    },
    {
      name: 'props with an index signature',
      filename,
      code: `${COMPONENTS} const element = <Open aria-label="Close" />;`,
    },
    {
      name: 'a component attribute that isn’t aria-*',
      filename,
      code: `${COMPONENTS} const element = <Title data-testid="title" />;`,
    },
  ],
  invalid: [
    {
      name: 'aria-label on a component without it',
      filename,
      code: `${COMPONENTS} const element = <Title aria-label="Name" />;`,
      errors: [
        {
          messageId: 'undeclared',
          data: { attribute: 'aria-label', component: 'Title' },
        },
      ],
    },
    {
      name: 'any aria-* on a compound part',
      filename,
      code: `${COMPONENTS} const element = <Card.Title aria-describedby="hint" />;`,
      errors: [
        {
          messageId: 'undeclared',
          data: { attribute: 'aria-describedby', component: 'Card.Title' },
        },
      ],
    },
  ],
});
