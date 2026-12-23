import type { CaseKeysType } from "../types/case-keys.type.js";

/**
 * An object type with its keys in snake case, at every level and inside arrays.
 *
 * It is the type of what `convertKeys` of `@sgx4u/object-toolkit` returns for
 * `deep` and `toSnakeCase`: give it as the type argument. Keys follow the
 * word rules of `SnakeCase`. Symbol keys are dropped and index signatures
 * stay. Two keys that convert to the same name hold either value. Functions,
 * dates, maps, sets and other built-ins stay. A class instance is converted
 * like an object, which the function does not do. It goes down 20 levels. A
 * union is converted member by member.
 *
 * @example
 * type Row = SnakeCaseKeys<{ userId: number; createdAt: Date }>;
 * // { user_id: number; created_at: Date }
 *
 * @see {@link CamelCaseKeys}
 * @see {@link SnakeCase}
 */
export type SnakeCaseKeys<Value> = CaseKeysType<Value, "snake">;
