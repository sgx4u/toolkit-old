/**
 * Gives a result that calls `forget` when it is a promise that rejects.
 *
 * A promise comes back as a second promise with the same outcome, so a
 * rejection that nobody handles is still reported. Any other value comes back
 * as it is.
 *
 * @example
 * forgetOnReject(1, () => {}) // 1
 */
export function forgetOnReject<Result>(
    result: Result,
    forget: () => void,
): Result {
    // Not every thenable: a `then` of a query builder starts its query.
    if (!(result instanceof Promise)) return result;

    return result.then(undefined, (error: unknown) => {
        forget();
        throw error;
    }) as Result;
}
