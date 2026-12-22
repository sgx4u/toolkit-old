/**
 * Awaits every value of an object and resolves with an object of the results.
 *
 * It is `Promise.all` with names in place of positions, so the work runs at
 * the same time and the first failure rejects the whole call. A value that is
 * not a promise passes through. The input is not mutated.
 *
 * @throws As a rejection, the error of the first value that rejects.
 * @example
 * const { user, posts } = await resolveObject({
 *     user: Promise.resolve({ name: "Ann" }),
 *     posts: Promise.resolve([]),
 * });
 * user.name // "Ann"
 */
export async function resolveObject<Values extends Record<string, unknown>>(
    values: Values,
): Promise<{ [Key in keyof Values]: Awaited<Values[Key]> }> {
    const entries = await Promise.all(
        Object.entries(values).map(async ([key, value]) => [key, await value]),
    );

    return Object.fromEntries(entries) as {
        [Key in keyof Values]: Awaited<Values[Key]>;
    };
}
