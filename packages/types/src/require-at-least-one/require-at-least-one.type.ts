import type { ExceptType } from "../types/keys.type.js";
import type { Simplify } from "../simplify/simplify.type.js";

/**
 * An object in which at least one of the named keys is present.
 *
 * The other keys do not change. Without the second argument every key counts.
 * A union is changed member by member. Name keys the type declares: a type
 * with only an index signature has none to name.
 *
 * @example
 * type Contact = RequireAtLeastOne<{ email?: string; phone?: string }>;
 * const contact: Contact = { phone: "12345" }; // {} is an error
 *
 * @see {@link RequireExactlyOne}
 * @see {@link RequireAllOrNone}
 */
export type RequireAtLeastOne<
    Shape,
    Keys extends keyof Shape = keyof Shape,
> = Shape extends unknown
    ? {
          [Key in Keys]-?: Simplify<
              ExceptType<Shape, Keys> &
                  Required<Pick<Shape, Key>> &
                  Partial<Pick<Shape, Exclude<Keys, Key>>>
          >;
      }[Keys]
    : never;
