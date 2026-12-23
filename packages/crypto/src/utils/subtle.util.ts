/**
 * Gives `crypto.subtle`, or a clear error where the runtime has none.
 *
 * @throws {Error} When `crypto.subtle` is missing.
 */
export function getSubtleCrypto(
    functionName: string,
): typeof globalThis.crypto.subtle {
    const subtle = globalThis.crypto?.subtle;
    if (subtle === undefined) {
        throw new Error(
            `${functionName}: crypto.subtle is not available; browsers give it only to secure contexts, which are HTTPS and localhost`,
        );
    }

    return subtle;
}
