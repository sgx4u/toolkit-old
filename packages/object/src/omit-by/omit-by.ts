import type { OmitByArgumentsType } from "./omit-by.type.js";

/**
 * Copies an object without the entries that the predicate accepts.
 *
 * The predicate is called once for each own string key, in key order. The values are not copied.
 *
 * @example
 * omitBy({ object: { a: 1, b: 2 }, predicate: (value) => value > 1 });
 * // { a: 1 }
 *
 * @see {@link pickBy}
 * @see {@link omit}
 */
export function omitBy<Source extends object>({
    object,
    predicate,
}: OmitByArgumentsType<Source>): Partial<Source> {
    const entries = Object.entries(object) as [string, Source[keyof Source]][];

    return Object.fromEntries(
        entries.filter(([key, value]) => !predicate(value, key)),
    ) as Partial<Source>;
}
