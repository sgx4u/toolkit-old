import type { IsBuiltInType } from "../types/built-in.type.js";
import type { KnownKeysType } from "../types/keys.type.js";
import type { Simplify } from "../simplify/simplify.type.js";

/** The declared keys of every member of a union. */
type AllKeysType<Union> = Union extends unknown
    ? IsBuiltInType<Union> extends true
        ? never
        : KnownKeysType<Union>
    : never;

/**
 * A union in which an object may have the keys of one member only.
 *
 * TypeScript accepts keys of several members of a plain union. Here each
 * member forbids the keys that only other members declare. Shared keys stay
 * usable. Primitive and built-in members do not change.
 *
 * @example
 * type Action = ExclusiveUnion<{ href: string } | { onClick: () => void }>;
 * const link: Action = { href: "/" }; // href with onClick is an error
 *
 * @see {@link RequireExactlyOne}
 */
export type ExclusiveUnion<
    Union,
    Keys extends PropertyKey = AllKeysType<Union>,
> = Union extends unknown
    ? IsBuiltInType<Union> extends true
        ? Union
        : Union extends object
          ? Simplify<
                Union &
                    Partial<Record<Exclude<Keys, KnownKeysType<Union>>, never>>
            >
          : Union
    : never;
