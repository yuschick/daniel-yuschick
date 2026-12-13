import type {
  FieldManagedAttribute,
  FieldOwnProps,
} from '@portfolio-patterns/Field';
import type { ComponentPropsWithRef } from 'react';

export interface SelectOption {
  /** The option's visible text. */
  label: string;
  /** What the form sends, never empty: that's the unanswered choice. */
  value: string;
}

export interface SelectProps
  extends
    Omit<
      ComponentPropsWithRef<'select'>,
      FieldManagedAttribute | 'multiple' | 'size'
    >,
    FieldOwnProps {
  /** The choices, in order. The empty first one is Select's own. */
  options: SelectOption[];
}
