import type { OptionalKeyType } from "../types/keys.type.js";
import type { Simplify } from "../simplify/simplify.type.js";

/**
 * The type of `{ ...first, ...second }`: two object types in one, the second
 * winning.
 *
 * A property that is optional in the second type and also exists in the first
 * one holds either value, and is optional only when the first one is. Index
 * signatures stay. A union is merged member by member.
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
          ? Simplify<
                {
                    [
                        Key in keyof First as Key extends keyof Second
                            ? never
                            : Key
                    ]: First[Key];
                } & {
                    [
                        Key in keyof Second as Key extends keyof First
                            ? Key extends OptionalKeyType<Second>
                                ? never
                                : Key
                            : Key
                    ]: Second[Key];
                } & {
                    [
                        Key in keyof First as Key extends keyof Second
                            ? Key extends OptionalKeyType<Second>
                                ? Key
                                : never
                            : never
                    ]:
                        | First[Key]
                        | Exclude<Second[Key & keyof Second], undefined>;
                }
            >
          : never
      : never;
