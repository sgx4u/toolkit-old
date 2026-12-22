/* eslint-disable @typescript-eslint/no-explicit-any -- only `any` matches a guard of every type: with `unknown` a guard that takes a narrower value does not fit. */

/** A type guard for any type. */
export type TypeGuardType = (value: any) => value is any;

/** Two or more guards, or one. An empty list proves nothing about a value. */
export type TypeGuardListType = readonly [TypeGuardType, ...TypeGuardType[]];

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
