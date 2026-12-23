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
    ? NonNullableByMemberType<Shape, Extract<Keys, keyof Shape>>
    : never;

/**
 * One member of a union. The two halves are apart, so that TypeScript still
 * reads the named keys as required inside a generic function: one is `never`
 * without such a key, the other with one.
 */
type NonNullableByMemberType<Shape, Keys extends keyof Shape> =
    | {
          [Found in Keys]-?: Simplify<
              ExceptType<Shape, Keys> & {
                  [
                      Key in keyof Shape as Key extends Keys ? Key : never
                  ]-?: NonNullable<Shape[Key]>;
              }
          >;
      }[Keys]
    | ([Keys] extends [never] ? Simplify<Shape> : never);
