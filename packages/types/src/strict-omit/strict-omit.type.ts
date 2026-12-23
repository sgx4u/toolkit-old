import type { ExceptType, KeysOfUnionType } from "../types/keys.type.js";
import type { Simplify } from "../simplify/simplify.type.js";

/**
 * `Omit` that only accepts keys the type has, so a misspelt or renamed key is
 * an error.
 *
 * A union is changed member by member, and a key of any member is accepted.
 * Modifiers and index signatures stay.
 *
 * @example
 * type PublicUser = StrictOmit<{ id: number; password: string }, "password">;
 * // { id: number }
 *
 * @see {@link DistributiveOmit}
 */
export type StrictOmit<
    Shape,
    Keys extends KeysOfUnionType<Shape>,
> = Shape extends unknown ? Simplify<ExceptType<Shape, Keys>> : never;
