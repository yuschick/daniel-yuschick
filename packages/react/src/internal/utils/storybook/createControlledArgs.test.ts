import type { Args } from '@storybook/react-vite';
import { describe, expect, it, vi } from 'vitest';

import { createControlledArgs } from './createControlledArgs';

// Reads the callback a controlled story renders with.
function readCallback(args: Args | undefined): (value: unknown) => void {
  const callback: unknown = args?.onIsOpenChange;
  if (typeof callback !== 'function') {
    throw new Error('Expected a callback.');
  }
  return (value) => {
    Reflect.apply(callback, undefined, [value]);
  };
}

const NAMES = {
  callbackName: 'onIsOpenChange',
  defaultName: 'defaultIsOpen',
  propName: 'isOpen',
};

describe('createControlledArgs', () => {
  it('should leave an uncontrolled story alone', () => {
    expect(
      createControlledArgs({
        ...NAMES,
        args: { defaultIsOpen: true },
        onUpdate: vi.fn(),
      }),
    ).toBeUndefined();
  });

  it('should drop the uncontrolled prop once the story is controlled', () => {
    const controlledArgs = createControlledArgs({
      ...NAMES,
      args: { defaultIsOpen: true, isOpen: false, title: 'Menu' },
      onUpdate: vi.fn(),
    });

    expect(controlledArgs).not.toHaveProperty('defaultIsOpen');
    expect(controlledArgs).toMatchObject({ isOpen: false, title: 'Menu' });
  });

  it('should call the story’s callback, then write the new state back', () => {
    const calls: string[] = [];
    const storyCallback = vi.fn(() => calls.push('story'));
    const onUpdate = vi.fn(() => calls.push('update'));
    const controlledArgs = createControlledArgs({
      ...NAMES,
      args: { isOpen: false, onIsOpenChange: storyCallback },
      onUpdate,
    });

    readCallback(controlledArgs)(true);

    expect(storyCallback).toHaveBeenCalledWith(true);
    expect(onUpdate).toHaveBeenCalledWith(true);
    expect(calls).toEqual(['story', 'update']);
  });

  it('should write the state back when the story has no callback', () => {
    const onUpdate = vi.fn();
    const controlledArgs = createControlledArgs({
      ...NAMES,
      args: { isOpen: true },
      onUpdate,
    });

    readCallback(controlledArgs)(false);

    expect(onUpdate).toHaveBeenCalledWith(false);
  });
});
