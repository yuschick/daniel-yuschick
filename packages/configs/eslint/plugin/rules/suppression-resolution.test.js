import { ruleTester } from '../rule-tester.js';
import { suppressionResolution } from './suppression-resolution.js';

ruleTester.run('suppression-resolution', suppressionResolution, {
  valid: [
    {
      name: 'rule, reason and a TODO',
      code: '// eslint-disable-next-line no-console -- a logger logs; TODO: report through a callback\nconsole.log(1);',
    },
    {
      name: 'rule, reason and a tracking issue',
      code: '/* eslint-disable-next-line eqeqeq -- deliberate (#12) */\nconst same = 1 == 1;',
    },
    {
      name: 'an issue link',
      code: 'const value = 1; // eslint-disable-line no-magic-numbers -- why, see github.com/owner/repo/issues/3',
    },
    {
      name: 'a block disable with a TODO, and its enable',
      code: '/* eslint-disable no-console -- why; TODO: #4 */\nconsole.log(1);\n/* eslint-enable no-console */',
    },
    {
      name: '@ts-expect-error with a reason and a TODO',
      code: '// @ts-expect-error -- upstream types omit inert (TODO: #402)\nconst element = 1;',
    },
    {
      name: 'a JSX comment',
      code: 'const element = (\n  <div>\n    {/* eslint-disable-next-line no-console -- why (#4) */}\n    <span />\n  </div>\n);',
    },
    {
      name: 'comments that only mention a directive',
      code: '// Never write a bare eslint-disable-next-line or @ts-expect-error\nconst text = "eslint-disable";',
    },
  ],
  invalid: [
    {
      name: 'a bare directive',
      code: '// eslint-disable-next-line\nconsole.log(1);',
      errors: [
        { messageId: 'missingRule' },
        { messageId: 'missingDescription' },
      ],
    },
    {
      name: 'a rule without a reason',
      code: '// eslint-disable-next-line no-console\nconsole.log(1);',
      errors: [{ messageId: 'missingDescription' }],
    },
    {
      name: 'a reason without a rule',
      code: '// eslint-disable-next-line -- why (#1)\nconsole.log(1);',
      errors: [{ messageId: 'missingRule' }],
    },
    {
      name: 'a reason without a TODO or tracking issue',
      code: '/* eslint-disable-next-line eqeqeq -- intentional loose check */\nconst same = 1 == 1;',
      errors: [{ messageId: 'missingResolution' }],
    },
    {
      name: 'a lowercase todo is not a TODO',
      code: '// eslint-disable-next-line no-console -- why; todo later\nconsole.log(1);',
      errors: [{ messageId: 'missingResolution' }],
    },
    {
      name: 'a block disable with a reason only',
      code: '/* eslint-disable no-console -- console logs are the point */\nconsole.log(1);\n/* eslint-enable no-console */',
      errors: [{ messageId: 'missingResolution' }],
    },
    {
      name: 'a bare @ts-expect-error',
      code: '// @ts-expect-error\nconst element = 1;',
      errors: [{ messageId: 'missingDescription' }],
    },
    {
      name: '@ts-expect-error with a reason only',
      code: '// @ts-expect-error -- Deleting to simulate environments without PointerEvent support\nconst element = 1;',
      errors: [{ messageId: 'missingResolution' }],
    },
  ],
});
