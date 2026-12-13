/**
 * The activation-derived handlers that are left out while inoperable. `onClick`
 * is guarded separately, because it gets a wrapper rather than being dropped.
 */
export type InoperableGuardedHandler =
  | 'onClickCapture'
  | 'onDoubleClick'
  | 'onMouseDown'
  | 'onMouseUp'
  | 'onPointerDown'
  | 'onPointerUp';

type InoperableHandlers<TElement extends Element> = Pick<
  React.DOMAttributes<TElement>,
  'onClick' | InoperableGuardedHandler
>;

export interface UseInoperableOptions<
  TElement extends Element = HTMLButtonElement,
> extends InoperableHandlers<TElement> {
  /** The consumer's `aria-disabled`, resolved last. */
  ariaDisabled?: React.AriaAttributes['aria-disabled'];
  /** A native-style `disabled` input, resolved after `isDisabled`. It never reaches the DOM. */
  disabled?: boolean;
  /** The documented disabled prop, resolved first. */
  isDisabled?: boolean;
  /** Makes the element inoperable and marks it busy, whatever the disabled inputs resolve to. */
  isPending?: boolean;
}

export interface UseInoperableReturn<
  TElement extends Element = HTMLButtonElement,
> {
  /** The props to set on the element, before `mergeProps` runs. */
  inoperableProps: InoperableHandlers<TElement> & {
    'aria-busy'?: 'true';
    'aria-disabled'?: 'true';
    'data-pending'?: 'true';
  };
  /** Whether the element is disabled, resolved from the three inputs. Pending doesn't change it. */
  isDisabled: boolean;
}
