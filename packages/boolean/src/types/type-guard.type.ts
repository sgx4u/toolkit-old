/* eslint-disable @typescript-eslint/no-explicit-any -- only `any` matches a guard of every type: with `unknown` a guard that takes a narrower value does not fit. */
import type { PredicateType } from "./predicate.type.js";

/** At least one guard: an empty list proves nothing about a value. */
export type TypeGuardListType = readonly [TypeGuardType, ...TypeGuardType[]];

/** A type guard for any type. */
type TypeGuardType = (value: any) => value is any;

/** A type guard that proves the types of all guards of a list. */
export type AllGuardsType<Guards extends TypeGuardListType> = GuardOrPredicate<
    Guards,
    GuardedByAll<Guards>
>;

/** A type guard that proves the type of one of the guards of a list. */
export type AnyGuardType<Guards extends TypeGuardListType> = GuardOrPredicate<
    Guards,
    Guarded<Guards[number]>
>;

/**
 * A type guard for `Narrowed`, or a plain predicate when the guards prove
 * nothing TypeScript can use: a list with a spread can hold guards its type
 * does not tell of, and a generic guard on its own proves `unknown`.
 */
type GuardOrPredicate<
    Guards extends TypeGuardListType,
    Narrowed,
> = number extends Guards["length"]
    ? PredicateType<GuardInput<Guards>>
    : unknown extends Narrowed
      ? PredicateType<GuardInput<Guards>>
      : (value: GuardInput<Guards>) => value is GuardInput<Guards> & Narrowed;

/** The type a guard proves. */
type Guarded<Guard> = Guard extends (value: any) => value is infer Narrowed
    ? Narrowed
    : never;

/** The type all guards of a list prove together. */
type GuardedByAll<Guards extends readonly unknown[]> = Guards extends readonly [
    infer First,
    ...infer Rest,
]
    ? GuardedByAll<Rest> & Guarded<First>
    : unknown;

/** The value every guard of a list takes. */
type GuardInput<Guards extends TypeGuardListType> = {
    [Index in keyof Guards]: (
        value: AnyToUnknown<Parameters<Guards[Index]>[0]>,
    ) => void;
}[number] extends (value: infer Value) => void
    ? Value
    : never;

/** `unknown` for `any`, which would switch the checks of the value off. */
type AnyToUnknown<Value> = 0 extends 1 & Value ? unknown : Value;
