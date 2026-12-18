import { Fragment, isValidElement } from 'react';

/**
 * Names a child in plain words for a development error, such as the one a
 * compound component throws when it finds a child it doesn't accept.
 *
 * @param child - Any child React could render.
 * @returns A short description, such as `<div>`, `a Fragment` or `the text "Hi"`.
 */
export function describeChild(child: React.ReactNode): string {
  if (typeof child === 'string') {
    return `the text "${child}"`;
  }
  if (typeof child === 'number' || typeof child === 'bigint') {
    return `the number ${String(child)}`;
  }
  if (!isValidElement(child)) {
    return 'a value that isn’t an element';
  }
  if (child.type === Fragment) {
    return 'a Fragment';
  }
  if (typeof child.type === 'string') {
    return `<${child.type}>`;
  }
  return typeof child.type === 'function' && child.type.name
    ? `<${child.type.name}>`
    : 'an element';
}
