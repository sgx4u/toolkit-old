import type { IsBuiltInType } from "../types/built-in.type.js";
import type { KeysOfUnionType } from "../types/keys.type.js";
import type { Simplify } from "../simplify/simplify.type.js";

/**
 * `Pick` applied to each member of a union.
 *
 * A key of any member is accepted. A member keeps the named keys it has.
 * Primitives and built-ins with none of them stay.
 * Modifiers stay.
 *
 * @example
 * type Event =
 *     | { type: "click"; x: number; at: Date }
 *     | { type: "key"; key: string; at: Date };
 * type Summary = DistributivePick<Event, "type" | "x" | "key">;
 * // { type: "click"; x: number } | { type: "key"; key: string }
 *
 * @see {@link DistributiveOmit}
 */
export type DistributivePick<
    Shape,
    Keys extends keyof Shape | KeysOfUnionType<Shape>,
> = Shape extends unknown
    ? [Extract<Keys, keyof Shape>] extends [never]
        ? Shape extends object
            ? IsBuiltInType<Shape> extends true
                ? Shape
                : Record<never, never>
            : Shape
        : Simplify<Pick<Shape, Keys & keyof Shape>>
    : never;
