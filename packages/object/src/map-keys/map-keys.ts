import type { MapKeysArgumentsType } from "./map-keys.type.js";

/**
 * Copies an object with each key replaced by what the mapper returns.
 *
 * When two entries get the same key, the later one wins.
 *
 * @example
 * mapKeys({ object: { a: 1, b: 2 }, mapper: (value, key) => `${key}${value}` });
 * // { a1: 1, b2: 2 }
 *
 * @see {@link mapValues}
 * @see {@link convertKeys}
 */
export function mapKeys<Source extends object>({
    object,
    mapper,
}: MapKeysArgumentsType<Source>): Record<string, Source[keyof Source]> {
    const entries = Object.entries(object) as [string, Source[keyof Source]][];

    return Object.fromEntries(
        entries.map(([key, value]) => [mapper(value, key), value]),
    );
}
