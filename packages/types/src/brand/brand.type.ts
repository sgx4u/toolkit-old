declare const brand: unique symbol;

/**
 * A base type with a tag, so two values of the same base type cannot be mixed
 * up.
 *
 * A plain `string` cannot be assigned to a `Brand<string, "UserId">`, but the
 * branded value can be used as a `string`. Make one with a type assertion
 * after checking the value. Brands stack.
 *
 * @example
 * type UserId = Brand<string, "UserId">;
 * const id = "u1" as UserId; // const other: UserId = "u1" is an error
 */
export type Brand<Base, Tag extends string> = Base & {
    readonly [brand]: { readonly [Key in Tag]: true };
};
