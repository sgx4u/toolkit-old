import { decodeBase64Url } from "@sgx4u/encoding-toolkit";
import { getTimeInMilliseconds } from "../utils/argument.util.js";
import { isSignedByAny } from "../utils/signature.util.js";
import type {
    VerifySignedTokenArgumentsType,
    VerifySignedTokenResultType,
} from "./verify-signed-token.type.js";

/**
 * Checks a signed token and gives its data.
 *
 * The signature is checked before the data is read. A token is expired from
 * the exact moment of its expiry.
 *
 * @throws {RangeError} When a secret is shorter than 32 bytes or `now` is
 * invalid.
 * @throws {Error} When `crypto.subtle` is missing.
 *
 * @example
 * await verifySignedToken({ token: "eyJleHAiOjkwMDAwMCwiZGF0YSI6eyJ1c2VySWQiOjQyfX0.YtfwD5TLZlix85yQ25vCfdMzcAqRpNl2JQAtfZjhhWs", secret: "a".repeat(32), now: 1000 }) // { isValid: true, payload: { userId: 42 } }
 * await verifySignedToken({ token: "eyJleHAiOjkwMDAwMCwiZGF0YSI6eyJ1c2VySWQiOjQyfX0.YtfwD5TLZlix85yQ25vCfdMzcAqRpNl2JQAtfZjhhWs", secret: "a".repeat(32), now: 900_000 }) // { isValid: false, reason: "expired" }
 * @see {@link createSignedToken} Creates a token.
 */
export async function verifySignedToken({
    token,
    secret,
    oldSecrets = [],
    now,
}: VerifySignedTokenArgumentsType): Promise<VerifySignedTokenResultType> {
    const time = getTimeInMilliseconds("verifySignedToken", now);
    const parts = token.split(".");
    const [body = "", signature = ""] = parts;
    const isSigned = await isSignedByAny({
        functionName: "verifySignedToken",
        purpose: "token",
        text: body,
        signature,
        secret,
        oldSecrets,
    });

    if (parts.length !== 2) return { isValid: false, reason: "malformed" };
    if (!isSigned) return { isValid: false, reason: "badSignature" };

    // Only createSignedToken, with a secret, writes a body that gets here.
    const { exp, data } = JSON.parse(decodeBase64Url(body)!) as {
        exp: number;
        data: unknown;
    };
    if (time >= exp) return { isValid: false, reason: "expired" };

    return { isValid: true, payload: data };
}
