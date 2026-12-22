import type { MapValuesArgumentsType } from "./map-values.type.js";

/**
 * Copies an object with each value replaced by what the mapper returns.
 *
 * The keys and their order stay the same.
 *
 * @example
 * mapValues({ object: { a: 1, b: 2 }, mapper: (value) => value * 10 });
 * // { a: 10, b: 20 }
 *
 * @see {@link mapKeys}
 * @see {@link mapEntries}
 * @see {@link mapValuesDeep}
 */
export function mapValues<Source extends object, Result>({
    object,
    mapper,
}: MapValuesArgumentsType<Source, Result>): Record<keyof Source, Result> {
    const entries = Object.entries(object) as [string, Source[keyof Source]][];

    return Object.fromEntries(
        entries.map(([key, value]) => [key, mapper(value, key)]),
    ) as Record<keyof Source, Result>;
}
