import { logger } from '@package-internal/utils/logger';
import { renderHook } from '@testing-library/react';
import { createElement, Fragment } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { UseFieldOptions } from './Field.types';
import { useField } from './useField';

const renderUseField = (options: Partial<UseFieldOptions> = {}) =>
  renderHook(() =>
    useField({ id: 'email', isOptional: false, label: 'Email', ...options }),
  ).result.current;

describe('useField', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    logger.clear('Field');
  });

  describe('controlProps', () => {
    it('holds an id, required and the class when there is only a label', () => {
      const { controlProps, hasDescription, hasError } = renderUseField();

      expect(controlProps.className).toContain('control');
      expect(controlProps).toEqual({
        'aria-describedby': undefined,
        'aria-invalid': undefined,
        className: controlProps.className,
        id: 'email',
        required: true,
      });
      expect(hasDescription).toBe(false);
      expect(hasError).toBe(false);
    });

    it('is not required when the field is optional', () => {
      const { controlProps } = renderUseField({ isOptional: true });

      expect(controlProps.required).toBe(false);
    });

    it('points to the description, and stays valid', () => {
      const { controlProps, descriptionProps, hasDescription } = renderUseField(
        { description: 'Only to write back' },
      );

      expect(hasDescription).toBe(true);
      expect(descriptionProps.id).toBe('email-description');
      expect(controlProps['aria-describedby']).toBe('email-description');
      expect(controlProps['aria-invalid']).toBeUndefined();
    });

    it('points to the error, and is invalid', () => {
      const { controlProps, errorProps, hasError } = renderUseField({
        errorMessage: 'Enter your email',
      });

      expect(hasError).toBe(true);
      expect(errorProps.id).toBe('email-error');
      expect(controlProps['aria-describedby']).toBe('email-error');
      expect(controlProps['aria-invalid']).toBe('true');
    });

    it('points to the description first, then the error', () => {
      const { controlProps } = renderUseField({
        description: 'Only to write back',
        errorMessage: 'Enter your email',
      });

      expect(controlProps['aria-describedby']).toBe(
        'email-description email-error',
      );
    });

    it.each(['', '   '])(
      'counts the description "%s" as left out',
      (description) => {
        const { controlProps, hasDescription } = renderUseField({
          description,
        });

        expect(hasDescription).toBe(false);
        expect(controlProps['aria-describedby']).toBeUndefined();
      },
    );
  });

  describe('errorMessage (D3)', () => {
    it.each([null, undefined, true, false, '', '   '])(
      'counts %j as no error',
      (errorMessage) => {
        const { controlProps, hasError } = renderUseField({ errorMessage });

        expect(hasError).toBe(false);
        expect(controlProps['aria-describedby']).toBeUndefined();
        expect(controlProps['aria-invalid']).toBeUndefined();
      },
    );

    it.each([
      ['an element', createElement('strong', null, 'Enter your email')],
      ['a number', 0],
      ['an empty array', []],
      ['an empty fragment', createElement(Fragment)],
    ])('counts %s as an error', (_name, errorMessage) => {
      const { controlProps, hasError } = renderUseField({ errorMessage });

      expect(hasError).toBe(true);
      expect(controlProps['aria-describedby']).toBe('email-error');
      expect(controlProps['aria-invalid']).toBe('true');
    });
  });

  describe('id (RX-12)', () => {
    it('uses the given id for the label and the control', () => {
      const { controlProps, labelProps } = renderUseField();

      expect(controlProps.id).toBe('email');
      expect(labelProps.htmlFor).toBe('email');
    });

    it('generates an id, and bases the others on it', () => {
      const { controlProps, descriptionProps, errorProps, labelProps } =
        renderUseField({ id: undefined });

      expect(controlProps.id).not.toBe('');
      expect(labelProps.htmlFor).toBe(controlProps.id);
      expect(descriptionProps.id).toBe(`${controlProps.id}-description`);
      expect(errorProps.id).toBe(`${controlProps.id}-error`);
    });
  });

  describe('label (D18)', () => {
    it.each(['', '   '])(
      'throws in development for the label "%s"',
      (label) => {
        // React logs an error thrown while rendering.
        vi.spyOn(console, 'error').mockImplementation(() => undefined);

        expect(() => renderUseField({ label })).toThrow('[@dy-react/field]');
      },
    );
  });
});
