import type {
  FieldManagedAttribute,
  FieldOwnProps,
} from '@portfolio-patterns/Field';
import type { ComponentPropsWithRef } from 'react';

export interface TextareaProps
  extends
    Omit<ComponentPropsWithRef<'textarea'>, FieldManagedAttribute>,
    FieldOwnProps {}
