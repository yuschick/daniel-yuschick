import assert from 'node:assert/strict';
import { before, describe, it } from 'node:test';

import { parseFigmaGuidance } from '../../../../packages/storybook-config/src/parseFigmaGuidance.ts';
import {
  checkSpecProps,
  compareProps,
  readComponentApis,
  readPropsText,
  withoutCode,
} from './check-props.js';

const parseGuidance = parseFigmaGuidance;

// Disclosure's description before its controlled props were added to it.
const OLD_DISCLOSURE_DESCRIPTION = [
  'A heading-like button that shows and hides a panel. Built as Disclosure in @dy/react on the native details and summary elements.',
  'PURPOSE: Detail that some readers want and most can skip, such as a TL;DR or the key points of a case study.',
  'PROPS: summaryText (string, required: the visible label), children (the panel), summaryAriaLabel (string, optional) and defaultIsOpen (boolean, default false). There&#39;s no controlled isOpen until something needs it. Native details attributes and ref pass through, except open.',
  'ACCESSIBILITY: The summary is the only control, and the browser gives it its expanded state.',
].join('\n');

const named = (...props) => new Map(props.map((prop) => [prop, prop]));

const facts = (description, properties = {}) => ({
  hash: '0',
  payload: { description, properties },
});

describe('readPropsText', () => {
  it('reads the PROPS and PARTS sections as the docs page parses them', () => {
    const text = readPropsText({
      description:
        'A card.\nPROPS: tone (default neutral).\n- isQuiet\nPARTS: Card.Media (objectFit).\nUSAGE: size is not a prop.',
      parseGuidance,
    });
    assert.equal(
      text,
      'tone (default neutral).\nisQuiet\nCard.Media (objectFit).',
    );
  });

  it('is undefined when the description has no PROPS section', () => {
    assert.equal(
      readPropsText({ description: 'A badge.\nUSAGE: intent', parseGuidance }),
      undefined,
    );
  });

  it("doesn't read a bare PROPS line, which the docs page shows as a paragraph", () => {
    assert.equal(
      readPropsText({
        description: 'A drawer.\n\nPROPS\n- placement: left | right',
        parseGuidance,
      }),
      undefined,
    );
  });

  it('decodes the entities Figma escapes', () => {
    assert.equal(
      readPropsText({ description: 'PROPS: it&#39;s text', parseGuidance }),
      "it's text",
    );
  });
});

describe('withoutCode', () => {
  it('drops braced code, nested braces included', () => {
    assert.equal(
      withoutCode(
        'children is {(controlProps) => <input {...controlProps} />}.',
      ),
      'children is .',
    );
  });
});

describe('compareProps', () => {
  const knownNames = new Set(['summaryText', 'isOpen', 'aria-label']);

  it('passes when the text names every public prop exactly', () => {
    assert.deepEqual(
      compareProps({
        label: 'Disclosure',
        text: 'summaryText (string) and isOpen (boolean).',
        publicProps: named('summaryText', 'isOpen'),
        knownNames,
      }),
      [],
    );
  });

  it('fails for a public prop the text leaves out', () => {
    assert.deepEqual(
      compareProps({
        label: 'Disclosure',
        text: 'summaryText (string).',
        publicProps: named('summaryText', 'isOpen'),
        knownNames,
      }),
      ["Disclosure: PROPS doesn't name the public prop isOpen."],
    );
  });

  it('matches whole names only, never part of a longer one', () => {
    const errors = compareProps({
      label: 'Typography',
      text: 'font-size/body/m and isOpenable.',
      publicProps: named('size', 'isOpen'),
      knownNames: new Set(['size', 'isOpen', 'isOpenable']),
    });
    assert.deepEqual(errors, [
      "Typography: PROPS doesn't name the public prop size.",
      "Typography: PROPS doesn't name the public prop isOpen.",
    ]);
  });

  it('says so when there is no PROPS section at all', () => {
    assert.deepEqual(
      compareProps({
        label: 'Icon',
        text: undefined,
        publicProps: named('icon'),
        knownNames: new Set(['icon']),
      }),
      [
        "Icon: PROPS doesn't name the public prop icon. The description has no PROPS section.",
      ],
    );
  });

  it('fails for an identifier the types lack', () => {
    assert.deepEqual(
      compareProps({
        label: 'Disclosure',
        text: 'summaryLabel (string) and aria-labelz.',
        publicProps: named(),
        knownNames,
      }),
      [
        "Disclosure: PROPS names summaryLabel, which isn't a prop in the types.",
        "Disclosure: PROPS names aria-labelz, which isn't a prop in the types.",
      ],
    );
  });

  it('leaves plain words, hooks and code samples alone', () => {
    assert.deepEqual(
      compareProps({
        label: 'Drawer',
        text: 'store comes from useDrawer. children is {(controlProps) => <input {...controlProps} />}.',
        publicProps: named(),
        knownNames,
      }),
      [],
    );
  });
});

describe('checkSpecProps', () => {
  const api = {
    publicProps: new Set(['tone']),
    allProps: new Set(['tone', 'children', 'id']),
    parts: new Map([
      [
        'Media',
        {
          publicProps: new Set(['objectFit']),
          allProps: new Set(['objectFit']),
        },
      ],
      [
        'Item',
        {
          publicProps: new Set(['href']),
          allProps: new Set(['href', 'title']),
        },
      ],
    ]),
  };
  const check = (options) =>
    checkSpecProps({
      meta: { component: 'Card', 'parts.card-item': '1:2 abc' },
      nativeAttributes: new Set(['className']),
      parseGuidance,
      specName: 'card',
      api,
      ...options,
    });

  it("requires a part without its own facts in the root's description", () => {
    assert.deepEqual(
      check({
        rootFacts: facts('PROPS: tone.'),
        partFacts: new Map([['card-item', facts('PROPS: href.')]]),
      }),
      ["Card: PROPS doesn't name the public prop Card.Media objectFit."],
    );
  });

  it('checks a part with its own facts against its own description', () => {
    assert.deepEqual(
      check({
        rootFacts: facts('PROPS: tone.\nPARTS: Card.Media (objectFit).'),
        partFacts: new Map([['card-item', facts('PROPS: title only.')]]),
      }),
      [
        "Card.Item (card-item.facts.json): PROPS doesn't name the public prop href.",
      ],
    );
  });

  it('lets a description name a Figma-only property and a native attribute', () => {
    assert.deepEqual(
      check({
        rootFacts: facts(
          'PROPS: tone. showDivider is a Figma-only switch, and className is left out.\nPARTS: Card.Media (objectFit).',
          { 'showDivider#1:2': { type: 'BOOLEAN' } },
        ),
        partFacts: new Map([['card-item', facts('PROPS: href.')]]),
      }),
      [],
    );
  });

  it('skips a Figma part with no part in code', () => {
    assert.deepEqual(
      check({
        meta: { component: 'Card', 'parts.card-picker': '1:3 def' },
        rootFacts: facts(
          'PROPS: tone.\nPARTS: Card.Media (objectFit), Card.Item (href).',
        ),
        partFacts: new Map([['card-picker', facts('PROPS: none.')]]),
      }),
      [],
    );
  });
});

describe('readComponentApis', () => {
  let apis;
  before(() => {
    apis = readComponentApis();
  });

  it("reads a component's own props, every branch of a state union included", () => {
    const disclosure = apis.components.get('Disclosure');
    assert.deepEqual([...disclosure.publicProps].sort(), [
      'defaultIsOpen',
      'isOpen',
      'onIsOpenChange',
      'store',
      'summaryAriaLabel',
      'summaryText',
    ]);
    assert.ok(disclosure.allProps.has('children'));
    assert.ok(
      disclosure.allProps.has('onToggle'),
      'inherited attributes count as props',
    );
    assert.ok(
      !disclosure.allProps.has('open'),
      'an omitted attribute is not a prop',
    );
  });

  it('keeps a name its element lacks, and drops one its element has', () => {
    assert.ok(apis.components.get('Button').publicProps.has('size'));
    assert.ok(!apis.components.get('Textarea').publicProps.has('rows'));
    assert.ok(!apis.components.get('Table').publicProps.has('aria-label'));
    // Typography renders a <time> through `as`, whose dateTime is native.
    assert.ok(!apis.components.get('Typography').publicProps.has('dateTime'));
  });

  it("reads a compound component's parts", () => {
    const card = apis.components.get('Card');
    assert.deepEqual([...card.parts.keys()].sort(), [
      'Actions',
      'Content',
      'Media',
      'Title',
    ]);
    assert.ok(card.parts.get('Media').publicProps.has('objectFit'));
  });

  it("fails Disclosure's old description, which left out its controlled props", () => {
    assert.deepEqual(
      checkSpecProps({
        meta: { component: 'Disclosure' },
        rootFacts: facts(OLD_DISCLOSURE_DESCRIPTION),
        partFacts: new Map(),
        api: apis.components.get('Disclosure'),
        nativeAttributes: apis.nativeAttributes,
        parseGuidance,
        specName: 'disclosure',
      }),
      [
        "Disclosure: PROPS doesn't name the public prop onIsOpenChange.",
        "Disclosure: PROPS doesn't name the public prop store.",
      ],
    );
  });
});
