import type { ExceptType } from "../types/keys.type.js";
import type { Simplify } from "../simplify/simplify.type.js";

/**
 * An object in which the named keys are all present or all absent.
 *
 * The other keys do not change. A union is changed member by member.
 *
 * @example
 * type Options = RequireAllOrNone<
 *     { host: string; user?: string; password?: string },
 *     "user" | "password"
 * >;
 * const options: Options = { host: "db" }; // a user alone is an error
 *
 * @see {@link RequireAtLeastOne}
 * @see {@link RequireExactlyOne}
 */
export type RequireAllOrNone<
    Shape,
    Keys extends keyof Shape,
> = Shape extends unknown
    ? | Simplify<ExceptType<Shape, Keys> & Required<Pick<Shape, Keys>>>
      | Simplify<ExceptType<Shape, Keys> & Partial<Record<Keys, never>>>
    : never;
