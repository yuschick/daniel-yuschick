import { act } from '@testing-library/react';

/** jsdom has no observers, so a stand-in records what it's given. */
export class ObserverStub {
  static instances: ObserverStub[] = [];

  callback: IntersectionObserverCallback;
  targets: Element[] = [];

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    ObserverStub.instances.push(this);
  }

  disconnect(): void {
    this.targets = [];
  }

  observe(target: Element): void {
    this.targets.push(target);
  }
}

export interface ReportOptions {
  id: string;
  isIntersecting: boolean;
}

/** Reports whether an element crosses the line its observer draws. */
export function report({ id, isIntersecting }: ReportOptions): void {
  act(() => {
    for (const { callback, targets } of ObserverStub.instances) {
      const target = targets.find((element) => element.id === id);

      if (target) {
        // The hooks read only these fields, and jsdom can't build a real
        // entry, so partial ones stand in for it and the observer (TS-09)
        callback(
          [{ isIntersecting, target } as unknown as IntersectionObserverEntry],
          {} as unknown as IntersectionObserver,
        );
      }
    }
  });
}
