import type { OmitArgumentsType } from "./omit.type.js";

/**
 * Copies an object without the listed keys.
 *
 * A listed key the object does not have is ignored. The values are not copied.
 *
 * @example
 * omit({ object: { id: 1, password: "x" }, keys: ["password"] });
 * // { id: 1 }
 *
 * @see {@link pick}
 * @see {@link omitBy}
 */
export function omit<Source extends object, Key extends keyof Source>({
    object,
    keys,
}: OmitArgumentsType<Source, Key>): Omit<Source, Key> {
    const omitted = new Set<string>(keys.map(String));

    return Object.fromEntries(
        Object.entries(object).filter(([key]) => !omitted.has(key)),
    ) as Omit<Source, Key>;
}
