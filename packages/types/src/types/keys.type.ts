/** Every key of every member of a union. */
export type KeysOfUnionType<Union> = Union extends unknown
    ? keyof Union
    : never;

/** The keys a type names, without its index signatures. */
export type KnownKeysType<Shape> = keyof {
    [
        Key in keyof Shape as string extends Key
            ? never
            : number extends Key
              ? never
              : symbol extends Key
                ? never
                : Key extends `${string}`
                  ? Record<never, never> extends Record<Key, 1>
                      ? never
                      : Key
                  : Key
    ]: 0;
};

/** The object without the keys. Modifiers and index signatures stay. */
export type ExceptType<Shape, Keys extends PropertyKey> = {
    [Key in keyof Shape as Key extends Keys ? never : Key]: Shape[Key];
};

/** The keys an object may be created without. */
export type OptionalKeyType<Shape> = {
    [Key in keyof Shape]-?: Record<never, never> extends Pick<Shape, Key>
        ? Key
        : never;
}[keyof Shape];

/**
 * The keys of one member of a union that a rule about several keys works on:
 * the named keys the member has, or without names its optional keys, or every
 * key when none is optional.
 */
export type RuleKeysType<Member, Keys extends PropertyKey> = [Keys] extends [
    never,
]
    ? [OptionalKeyType<Member>] extends [never]
        ? keyof Member
        : OptionalKeyType<Member>
    : Extract<Keys, keyof Member>;
