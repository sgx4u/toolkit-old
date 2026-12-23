import type { IsBuiltInType } from "../types/built-in.type.js";

/**
 * Makes every nested property read-only.
 *
 * It goes through objects, arrays, tuples, maps and sets, down to 20 levels;
 * deeper values stay as they are. A `Map` becomes a `ReadonlyMap` and a `Set`
 * a `ReadonlySet`. Map keys stay. Primitives, functions, dates and other
 * built-ins stay as they are. A union is changed member by member.
 *
 * @example
 * type Frozen = DeepReadonly<{ tags: string[] }>;
 * // { readonly tags: readonly string[] }
 *
 * @see {@link DeepPartial}
 * @see {@link Writable}
 */
export type DeepReadonly<Shape> = DeepReadonlyLevelType<Shape, []>;

/** One level of `DeepReadonly`. */
type DeepReadonlyLevelType<Shape, Depth extends 0[]> = 0 extends 1 & Shape
    ? Shape
    : Depth["length"] extends 20
      ? Shape
      : Shape extends ReadonlyMap<infer Key, infer Value>
        ? ReadonlyMap<Key, DeepReadonlyLevelType<Value, [...Depth, 0]>>
        : Shape extends ReadonlySet<infer Item>
          ? ReadonlySet<DeepReadonlyLevelType<Item, [...Depth, 0]>>
          : IsBuiltInType<Shape> extends true
            ? Shape
            : Shape extends object
              ? {
                    readonly [Key in keyof Shape]: DeepReadonlyLevelType<
                        Shape[Key],
                        [...Depth, 0]
                    >;
                }
              : Shape;
