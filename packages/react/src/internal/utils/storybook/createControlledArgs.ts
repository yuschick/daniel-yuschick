import type { Args } from '@storybook/react-vite';

export interface CreateControlledArgsOptions {
  /** The story's current args. */
  args: Args;
  /** The callback the component calls with the new state, e.g. `onIsOpenChange`. */
  callbackName: string;
  /** The uncontrolled prop, which a controlled component can't take, e.g. `defaultIsOpen`. */
  defaultName: string;
  /** Writes the new state back to the story's args, so the control follows it. */
  onUpdate: (value: unknown) => void;
  /** The controlled prop, e.g. `isOpen`. */
  propName: string;
}

type StateCallback = (value: unknown) => void;

function isStateCallback(value: unknown): value is StateCallback {
  return typeof value === 'function';
}

/**
 * The args a sandbox renders with once its control makes the component
 * controlled: the uncontrolled prop dropped, and the callback writing the new
 * state back to the args as an app's state would, after calling the story's
 * own. Returns `undefined` while the component is uncontrolled.
 */
export function createControlledArgs({
  args,
  callbackName,
  defaultName,
  onUpdate,
  propName,
}: CreateControlledArgsOptions): Args | undefined {
  if (args[propName] === undefined) {
    return undefined;
  }
  const storyCallback: unknown = args[callbackName];
  const controlledArgs = Object.fromEntries(
    Object.entries(args).filter(([name]) => name !== defaultName),
  );
  return {
    ...controlledArgs,
    [callbackName]: (value: unknown) => {
      if (isStateCallback(storyCallback)) {
        storyCallback(value);
      }
      onUpdate(value);
    },
  };
}
