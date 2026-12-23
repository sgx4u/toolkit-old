import type { KnownKeysType, OptionalKeyType } from "../types/keys.type.js";
import type { Simplify } from "../simplify/simplify.type.js";

/**
 * The type of `{ ...first, ...second }`: two object types in one, the second
 * winning.
 *
 * A property that is optional in the second type and also exists in the first
 * one holds either value, and is optional only when the first one is. So does a
 * key the second type may hold only through an index signature. Index
 * signatures stay. A union is merged member by member, and `null` or
 * `undefined` adds nothing. A type cannot tell the prototype methods of a class
 * instance from its own properties, so they stay, though a real spread drops
 * them.
 *
 * @example
 * type Settings = Merge<{ port: number; host: string }, { port?: string }>;
 * // { host: string; port: number | string }
 *
 * @see {@link Simplify}
 */
export type Merge<First, Second> = 0 extends 1 & (First | Second)
    ? First & Second
    : First extends unknown
      ? Second extends unknown
          ? MergeMemberType<SpreadType<First>, SpreadType<Second>>
          : never
      : never;

/** Spreading `null` or `undefined` adds nothing. */
type SpreadType<Member> = Member extends null | undefined
    ? Record<never, never>
    : Member;

/** The keys every value of the type holds. */
type SureKeysType<Shape> = Exclude<
    KnownKeysType<Shape>,
    OptionalKeyType<Shape>
>;

/**
 * One member of each side. A key the second type may lack, because it is
 * optional or comes from an index signature, can keep the first value.
 */
type MergeMemberType<First, Second> = Simplify<
    {
        [
            Key in keyof First as Key extends keyof Second ? never : Key
        ]: First[Key];
    } & {
        [
            Key in keyof Second as Key extends KnownKeysType<First>
                ? Key extends SureKeysType<Second>
                    ? Key
                    : never
                : Key
        ]: Key extends keyof First
            ? Key extends SureKeysType<Second>
                ? Second[Key]
                : First[Key] | Required<Second>[Key]
            : Second[Key];
    } & {
        [
            Key in keyof First as Key extends keyof Second
                ? Key extends SureKeysType<Second>
                    ? never
                    : Key
                : never
        ]: First[Key] | Required<Second>[Key & keyof Second];
    }
>;
