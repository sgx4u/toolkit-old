import type { ExceptType, KeysOfUnionType } from "../types/keys.type.js";
import type { Simplify } from "../simplify/simplify.type.js";

/**
 * Makes the named keys required.
 *
 * The `?` is removed, with the `undefined` it added. `null` stays; use
 * `NonNullableBy` to remove it. A union is changed member by member.
 *
 * @example
 * type Saved = RequiredBy<{ id?: number; name?: string }, "id">;
 * // { name?: string; id: number }
 *
 * @see {@link PartialBy}
 * @see {@link NonNullableBy}
 */
export type RequiredBy<
    Shape,
    Keys extends KeysOfUnionType<Shape>,
> = Shape extends unknown
    ? Simplify<
          ExceptType<Shape, Keys> & {
              [
                  Key in keyof Shape as Key extends Keys ? Key : never
              ]-?: Shape[Key];
          }
      >
    : never;
