import type {
  FieldManagedAttribute,
  FieldOwnProps,
} from '@portfolio-patterns/Field';
import type { ComponentPropsWithRef } from 'react';

export interface TextFieldProps
  extends
    Omit<ComponentPropsWithRef<'input'>, FieldManagedAttribute>,
    FieldOwnProps {}
