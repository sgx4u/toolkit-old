import { createSignature } from "../utils/signature.util.js";
import type { SignValueArgumentsType } from "./sign-value.type.js";

/**
 * Signs a text, for a cookie or a link that must come back unchanged.
 *
 * The result is the value, a dot and an HMAC-SHA-256 signature. The value is
 * not hidden and the result does not expire. The same value and secret give
 * the same result, so put the purpose in the value, such as `"user:42"`, when
 * one secret signs several kinds of value.
 *
 * @throws {RangeError} When the secret is shorter than 32 bytes.
 * @throws {Error} When `crypto.subtle` is missing.
 *
 * @example
 * await signValue({ value: "user:42", secret: "a".repeat(32) }) // "user:42.2HbdIXYlzMJr7LMBthrB9Blwj45MMmwNZogQiHq_BHk"
 * @see {@link verifySignedValue} Reads the value back.
 * @see {@link createSignedToken} Signs data that expires.
 */
export async function signValue({
    value,
    secret,
}: SignValueArgumentsType): Promise<string> {
    const signature = await createSignature({
        functionName: "signValue",
        purpose: "value",
        text: value,
        secret,
    });

    return `${value}.${signature}`;
}
