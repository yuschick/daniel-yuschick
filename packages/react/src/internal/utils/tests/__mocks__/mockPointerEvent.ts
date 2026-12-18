import { vi } from 'vitest';

export function disablePointerEvents() {
  const savedPointerEvent = window.PointerEvent;
  const savedOnpointerdown = window.onpointerdown;
  // Simulates an environment without PointerEvent support. Reflect, unlike
  // `delete`, may remove a property the DOM types declare as required.
  Reflect.deleteProperty(window, 'PointerEvent');
  Reflect.deleteProperty(window, 'onpointerdown');

  return () => {
    window.PointerEvent = savedPointerEvent;
    window.onpointerdown = savedOnpointerdown;
  };
}

export function mockPointerEvent() {
  vi.stubGlobal(
    'PointerEvent',
    class PointerEvent extends MouseEvent {
      constructor(type: string, props: PointerEventInit = {}) {
        super(type, props);
        Object.assign(this, props);
      }
    },
  );
}

export function restorePointerEvent() {
  vi.unstubAllGlobals();
}
