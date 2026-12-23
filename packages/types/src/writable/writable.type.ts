import type { IsBuiltInType } from "../types/built-in.type.js";

/**
 * Removes `readonly` from the properties of an object, an array or a tuple.
 *
 * Only the first level changes. Optional properties stay optional. A union is
 * changed member by member. Primitives, functions, dates and other built-ins
 * stay as they are, and so do `ReadonlyMap` and `ReadonlySet`.
 *
 * @example
 * type Draft = Writable<{ readonly id: number; readonly tags?: string[] }>;
 * // { id: number; tags?: string[] }
 *
 * @see {@link DeepReadonly}
 */
export type Writable<Shape> = unknown extends Shape
    ? 0 extends 1 & Shape
        ? WritableMemberType<Shape>
        : Shape
    : WritableMemberType<Shape>;

/** One member of a union. */
type WritableMemberType<Shape> = Shape extends unknown
    ? IsBuiltInType<Shape> extends true
        ? Shape
        : { -readonly [Key in keyof Shape]: Shape[Key] }
    : never;
