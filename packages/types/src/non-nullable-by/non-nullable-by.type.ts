import type { ExceptType, KeysOfUnionType } from "../types/keys.type.js";
import type { Simplify } from "../simplify/simplify.type.js";

/**
 * Makes the named keys required and removes `null` and `undefined` from them.
 *
 * It is the type of a row after a check such as `email IS NOT NULL`. A union
 * is changed member by member, and a member with none of the keys stays.
 *
 * @example
 * type Reachable = NonNullableBy<{ id: number; email?: string | null }, "email">;
 * // { id: number; email: string }
 *
 * @see {@link RequiredBy}
 */
export type NonNullableBy<
    Shape,
    Keys extends keyof Shape | KeysOfUnionType<Shape>,
> = Shape extends unknown
    ? [Extract<Keys, keyof Shape>] extends [never]
        ? Simplify<Shape>
        : Simplify<
              ExceptType<Shape, Keys> & {
                  [
                      Key in keyof Shape as Key extends Keys ? Key : never
                  ]-?: NonNullable<Shape[Key]>;
              }
          >
    : never;
