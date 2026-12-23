import type { ExceptType } from "../types/keys.type.js";
import type { Simplify } from "../simplify/simplify.type.js";

/**
 * An object in which exactly one of the named keys is present.
 *
 * The other keys do not change. Without the second argument every key counts.
 * A union is changed member by member.
 *
 * @example
 * type Source = RequireExactlyOne<{ url?: string; file?: string }>;
 * const source: Source = { url: "a.png" }; // both keys are an error
 *
 * @see {@link RequireAtLeastOne}
 * @see {@link ExclusiveUnion}
 */
export type RequireExactlyOne<
    Shape,
    Keys extends keyof Shape = keyof Shape,
> = Shape extends unknown
    ? {
          [Key in Keys]-?: Simplify<
              ExceptType<Shape, Keys> &
                  Required<Pick<Shape, Key>> &
                  Partial<Record<Exclude<Keys, Key>, never>>
          >;
      }[Keys]
    : never;
