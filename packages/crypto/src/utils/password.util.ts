import { toBytes } from "./bytes.util.js";
import { getSubtleCrypto } from "./subtle.util.js";

/** The arguments of `derivePasswordHash`. */
type DerivePasswordHashArgumentsType = {
    functionName: string;
    password: string;
    salt: Uint8Array<ArrayBuffer>;
    iterations: number;
    byteLength: number;
};

/**
 * Derives the PBKDF2-SHA-256 hash of a password in Unicode NFC form.
 *
 * A runtime that refuses the count gives an error; the count is never lowered.
 *
 * @throws {Error} When `crypto.subtle` is missing, or the runtime refuses to
 * derive with this many iterations.
 */
export async function derivePasswordHash({
    functionName,
    password,
    salt,
    iterations,
    byteLength,
}: DerivePasswordHashArgumentsType): Promise<Uint8Array<ArrayBuffer>> {
    const subtle = getSubtleCrypto(functionName);
    const key = await subtle.importKey(
        "raw",
        toBytes(password.normalize("NFC")),
        "PBKDF2",
        false,
        ["deriveBits"],
    );

    try {
        const bits = await subtle.deriveBits(
            { name: "PBKDF2", hash: "SHA-256", salt, iterations },
            key,
            byteLength * 8,
        );
        return new Uint8Array(bits);
    } catch (cause) {
        const reason = cause instanceof Error ? cause.message : String(cause);
        throw new Error(
            `${functionName}: this runtime refused ${iterations} PBKDF2 iterations (${reason}); Cloudflare Workers, for one, allows at most 100000`,
            { cause },
        );
    }
}
