import { ruleTester } from '../rule-tester.js';
import { hookReturnName } from './hook-return-name.js';

ruleTester.run('hook-return-name', hookReturnName, {
  valid: [
    {
      name: 'Use[HookName]Return',
      code: 'export function useAccordion(options: UseAccordionOptions): UseAccordionReturn { return state; }',
    },
    {
      name: 'a context hook',
      code: 'export function useNavigationContext(part: string): UseNavigationContextReturn { return context; }',
    },
    {
      name: 'a generic return interface',
      code: 'function useList<Item>(): UseListReturn<Item> { return list; }',
    },
    {
      name: 'an arrow function hook',
      code: 'const useToggle = (): UseToggleReturn => state;',
    },
    {
      name: 'a hook that returns nothing',
      code: 'function useReturnFocus(enabled: boolean): void {}',
    },
    {
      name: 'a keyword return',
      code: 'function useResolvedId(externalId?: string): string { return id; }',
    },
    {
      name: 'a union with a library type',
      code: 'function useMergeRefs<Instance>(refs: Ref<Instance>[]): null | React.RefCallback<Instance> { return null; }',
    },
    {
      name: 'functions that are not hooks are ignored',
      code: 'function user() { return 1; } const used = () => 1; function getNavigationProps() { return {}; }',
    },
  ],
  invalid: [
    {
      name: 'an inferred return type',
      code: 'export function useAccordion(options: UseAccordionOptions) { return state; }',
      errors: [
        {
          messageId: 'missingReturnType',
          data: { name: 'useAccordion', expected: 'UseAccordionReturn' },
        },
      ],
    },
    {
      name: 'an inferred return type on an arrow function',
      code: 'const useToggle = () => state;',
      errors: [{ messageId: 'missingReturnType' }],
    },
    {
      name: 'a context value name (TS-05, Navigation round 3)',
      code: 'export function useNavigationContext(part: string): NavigationContextValue { return context; }',
      errors: [
        {
          messageId: 'wrongName',
          data: {
            name: 'useNavigationContext',
            expected: 'UseNavigationContextReturn',
            actual: 'NavigationContextValue',
          },
        },
      ],
    },
    {
      name: 'an ambiguous name',
      code: 'function useAccordion(): AccordionState { return state; }',
      errors: [{ messageId: 'wrongName' }],
    },
    {
      name: 'an inline object type',
      code: 'function useAccordion(): { isOpen: boolean } { return state; }',
      errors: [
        {
          messageId: 'wrongName',
          data: {
            name: 'useAccordion',
            expected: 'UseAccordionReturn',
            actual: 'an inline object type',
          },
        },
      ],
    },
  ],
});
