import type { ModelElement } from './model-element.ts';

export type ElementDefinition<Args extends unknown[], T extends ModelElement> = {
  (...args: Args): T;
  readonly is: (value: unknown) => value is T;
};

// Readonly is ignored by ordinary assignability. Compare each property type
// with its readonly form, leaving methods and callable fields to the runtime freeze.
type Equal<Left, Right> =
  (<Value>() => Value extends Left ? 1 : 2) extends
  (<Value>() => Value extends Right ? 1 : 2) ? true : false;

type IsCallable<T> = [NonNullable<T>] extends [never] ? false
  : NonNullable<T> extends (...args: never[]) => unknown ? true : false;

type WritableDataKeys<T> = {
  [Key in keyof T]-?: IsCallable<T[Key]> extends true ? never
    : Equal<Pick<T, Key>, Readonly<Pick<T, Key>>> extends true ? never : Key;
}[keyof T];

/** Expose typed construction, shallow instance freezing, and class recognition. */
export function defineElement<Args extends unknown[], T extends ModelElement>(
  constructor: (new (...args: Args) => T) &
    (WritableDataKeys<NoInfer<T>> extends never ? unknown : never),
): ElementDefinition<Args, T> {
  return Object.freeze(Object.assign(
    (...args: Args): T => {
      const instance = new constructor(...args);
      Object.freeze(instance);
      return instance;
    },
    { is: (value: unknown): value is T => value instanceof constructor },
  ));
}
