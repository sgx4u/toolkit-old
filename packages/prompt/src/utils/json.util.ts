/**
 * The value of a JSON text, or `undefined` when it is not JSON or holds an
 * integer too large for a number to keep exactly.
 */
export function parseExactJson(text: string): unknown {
    let isExact = true;
    try {
        const value = JSON.parse(text, (key, inner: unknown) => {
            if (Number.isInteger(inner) && !Number.isSafeInteger(inner)) {
                isExact = false;
            }
            return inner;
        }) as unknown;

        return isExact ? value : undefined;
    } catch {
        return undefined;
    }
}
