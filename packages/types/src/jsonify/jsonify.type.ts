import type { JsonValue } from "../json-value/json-value.type.js";
import type { Simplify } from "../simplify/simplify.type.js";

/** What `JSON.stringify` leaves out. */
type DroppedType =
    | undefined
    | symbol
    | ((...args: never[]) => unknown)
    | (abstract new (...args: never[]) => unknown);

/** One level of `Jsonify`. */
type JsonifyLevelType<Value, Depth extends 0[]> = 0 extends 1 & Value
    ? Value
    : Value extends { toJSON(...args: never[]): infer Result }
      ? JsonifyLevelType<Result, [...Depth, 0]>
      : Value extends string | number | boolean | null
        ? Value
        : Value extends DroppedType | bigint
          ? never
          : Depth["length"] extends 20
            ? JsonValue
            : Value extends
                    | RegExp
                    | ReadonlyMap<unknown, unknown>
                    | ReadonlySet<unknown>
                    | WeakMap<object, unknown>
                    | WeakSet<object>
              ? Record<string, never>
              : Value extends DataView
                ? Record<string, never>
                : Value extends ArrayBufferView & { length: number }
                  ? { [key: string]: number }
                  : Value extends ArrayBuffer
                    ? Record<string, never>
                    : Value extends readonly unknown[]
                      ? {
                            -readonly [Index in keyof Value]: JsonifyItemType<
                                Value[Index],
                                [...Depth, 0]
                            >;
                        }
                      : unknown extends Value
                        ? Value
                        : Value extends object
                          ? JsonifyObjectType<Value, Depth>
                          : never;

/** An item of an array. What is left out of an object is `null` here. */
type JsonifyItemType<Value, Depth extends 0[]> = Value extends DroppedType
    ? null
    : JsonifyLevelType<Value, Depth>;

/** The properties of an object. One that may be left out becomes optional. */
type JsonifyObjectType<Value, Depth extends 0[]> = Simplify<
    {
        -readonly [
            Key in keyof Value as Key extends symbol
                ? never
                : [Extract<Value[Key], DroppedType>] extends [never]
                  ? Key
                  : never
        ]: JsonifyLevelType<Value[Key], [...Depth, 0]>;
    } & {
        -readonly [
            Key in keyof Value as Key extends symbol
                ? never
                : [Extract<Value[Key], DroppedType>] extends [never]
                  ? never
                  : [Exclude<Value[Key], DroppedType>] extends [never]
                    ? never
                    : Key
        ]?: JsonifyLevelType<Exclude<Value[Key], DroppedType>, [...Depth, 0]>;
    }
>;

/**
 * The type a value has after `JSON.parse(JSON.stringify(value))`.
 *
 * A value with `toJSON`, such as a `Date`, gives what that method returns.
 * Functions, symbols and `undefined` are left out of objects and become `null`
 * in arrays. A property that may be one of them is optional. Maps, sets,
 * regular expressions and buffers become empty objects, and a typed array
 * becomes an object of numbers. A `bigint` gives `never`, since
 * `JSON.stringify` throws for it. `NaN` and the infinities become `null`,
 * which the type cannot see. A getter of a class is typed as a property. It
 * goes down 20 levels.
 *
 * @example
 * type Reply = Jsonify<{ at: Date; save(): void; note?: string }>;
 * // { at: string; note?: string }
 *
 * @see {@link JsonValue}
 */
export type Jsonify<Value> = JsonifyLevelType<Value, []>;
