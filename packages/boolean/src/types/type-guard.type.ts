/* eslint-disable @typescript-eslint/no-explicit-any -- only `any` matches a guard of every type: with `unknown` a guard that takes a narrower value does not fit. */

/** A type guard for any type. */
export type TypeGuardType = (value: any) => value is any;

/** At least one guard: an empty list proves nothing about a value. */
export type TypeGuardListType = readonly [TypeGuardType, ...TypeGuardType[]];

/**
 * A list whose length TypeScript knows, else `never`. A list with a spread can
 * hold guards the type does not tell of, so its `false` proves nothing.
 */
export type FixedListType<List extends readonly unknown[]> =
    number extends List["length"] ? never : List;

/** The type a guard proves. */
export type GuardedType<Guard> = Guard extends (
    value: any,
) => value is infer Narrowed
    ? Narrowed
    : never;

/** The value every guard of a list takes. */
export type GuardInputType<Guards extends TypeGuardListType> = {
    [Index in keyof Guards]: (value: Parameters<Guards[Index]>[0]) => void;
}[number] extends (value: infer Value) => void
    ? Value
    : never;

/** The type all guards of a list prove together. */
export type GuardedByAllType<Guards extends readonly unknown[]> =
    Guards extends readonly [infer First, ...infer Rest]
        ? GuardedByAllType<Rest> & GuardedType<First>
        : unknown;
