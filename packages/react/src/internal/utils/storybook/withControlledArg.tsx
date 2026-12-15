import type { Decorator } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';

import { createControlledArgs } from './createControlledArgs';
import type { CreateControlledArgsOptions } from './createControlledArgs';

export type WithControlledArgOptions = Pick<
  CreateControlledArgsOptions,
  'callbackName' | 'defaultName' | 'propName'
>;

/**
 * Keeps a sandbox working when its control makes the component controlled:
 * the component's callback updates the arg, as an app's state would, so the
 * component and the control both follow a click.
 */
export function withControlledArg(
  options: WithControlledArgOptions,
): Decorator {
  return function ControlledArgDecorator(Story) {
    const [args, updateArgs] = useArgs();
    const controlledArgs = createControlledArgs({
      ...options,
      args,
      onUpdate: (value) => {
        updateArgs({ [options.propName]: value });
      },
    });
    return controlledArgs ? <Story args={controlledArgs} /> : <Story />;
  };
}
