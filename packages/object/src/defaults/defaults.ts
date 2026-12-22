import type { DefaultsArgumentsType } from "./defaults.type.js";

/**
 * Fills the missing and `undefined` keys of an object from another one, one level deep.
 *
 * `null`, `0`, `false` and empty text are values and are kept.
 *
 * @example
 * defaults({ object: { port: undefined, host: "a" }, defaults: { port: 80, host: "b" } });
 * // { port: 80, host: "a" }
 *
 * @see {@link defaultsDeep}
 */
export function defaults<Source extends object, Defaults extends object>({
    object,
    defaults: fallbacks,
}: DefaultsArgumentsType<Source, Defaults>): Source & Defaults {
    const defined = Object.entries(object).filter(
        ([, value]) => value !== undefined,
    );

    return Object.fromEntries([
        ...Object.entries(object),
        ...Object.entries(fallbacks),
        ...defined,
    ]) as Source & Defaults;
}
