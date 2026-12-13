import type { ReactNode } from 'react';

/** What every field takes, whatever its control is (contact D4, D5). */
export interface FieldOwnProps {
  /** A hint between the label and the control. There's never a placeholder (contact D4). */
  description?: string;
  /** What's wrong and how to fix it. Giving one is what makes the field invalid (contact D5). */
  errorMessage?: string;
  /** The control's id. Left out, one is generated. */
  id?: string;
  /**
   * Adds "(optional)" to the label and drops the control's `required`.
   *
   * @default false
   */
  isOptional?: boolean;
  /** The visible label above the control. */
  label: string;
}

/** What Field gives its control, which spreads it last so nothing undoes the wiring. */
export interface FieldControlProps {
  'aria-describedby'?: string;
  'aria-invalid'?: 'true';
  /** The look every control shares. */
  className?: string;
  id: string;
  required: boolean;
}

export interface FieldProps extends FieldOwnProps {
  /** Renders the native control with Field's props. */
  children: (controlProps: FieldControlProps) => ReactNode;
}

/** The control's attributes that Field decides, so no field takes them (contact D4, D5). */
export type FieldManagedAttribute =
  'children' | 'disabled' | 'placeholder' | 'style' | keyof FieldControlProps;

export type UseFieldOptions = Omit<FieldProps, 'children' | 'label'>;

export interface UseFieldReturn {
  controlProps: FieldControlProps;
  descriptionProps: { id: string };
  errorProps: { id: string };
  labelProps: { htmlFor: string };
}
