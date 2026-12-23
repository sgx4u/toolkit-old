import type { CaseKeysType } from "../types/case-keys.type.js";

/**
 * An object type with its keys in camel case, at every level and inside arrays.
 *
 * It is the type of what `convertKeys` of `@sgx4u/object-toolkit` returns for
 * `deep` and `toCamelCase`: give it as the type argument. Keys follow the
 * word rules of `CamelCase`. Symbol keys are dropped and index signatures
 * stay. Two keys that convert to the same name hold either value. Functions,
 * dates, maps, sets and other built-ins stay. A class instance is converted
 * like an object, which the function does not do. It goes down 20 levels. A
 * union is converted member by member.
 *
 * @example
 * type Row = CamelCaseKeys<{ user_id: number; tags_list: { tag_name: string }[] }>;
 * // { userId: number; tagsList: { tagName: string }[] }
 *
 * @see {@link SnakeCaseKeys}
 * @see {@link CamelCase}
 */
export type CamelCaseKeys<Value> = CaseKeysType<Value, "camel">;
