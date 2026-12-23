import { isSignedByAny } from "../utils/signature.util.js";
import type { VerifySignedValueArgumentsType } from "./verify-signed-value.type.js";

/**
 * Gives the value of a signed text when its signature is right.
 *
 * It gives `undefined` when the value or the signature was changed, when no
 * secret matches, and for text `signValue` did not write. An empty value gives
 * `""`, so test the result against `undefined`.
 *
 * @throws {RangeError} When a secret is shorter than 32 bytes.
 * @throws {Error} When `crypto.subtle` is missing.
 *
 * @example
 * await verifySignedValue({ signedValue: "user:42.2HbdIXYlzMJr7LMBthrB9Blwj45MMmwNZogQiHq_BHk", secret: "a".repeat(32) }) // "user:42"
 * await verifySignedValue({ signedValue: "user:43.2HbdIXYlzMJr7LMBthrB9Blwj45MMmwNZogQiHq_BHk", secret: "a".repeat(32) }) // undefined
 * @see {@link signValue} Signs a value.
 */
export async function verifySignedValue({
    signedValue,
    secret,
    oldSecrets = [],
}: VerifySignedValueArgumentsType): Promise<string | undefined> {
    const dot = signedValue.lastIndexOf(".");
    const value = signedValue.slice(0, Math.max(dot, 0));
    const isSigned = await isSignedByAny({
        functionName: "verifySignedValue",
        purpose: "value",
        text: value,
        signature: signedValue.slice(dot + 1),
        secret,
        oldSecrets,
    });

    return isSigned && dot !== -1 ? value : undefined;
}
