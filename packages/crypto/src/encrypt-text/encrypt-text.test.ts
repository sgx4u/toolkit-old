import { describe, expect, it } from "vitest";
import { encryptText } from "./encrypt-text.js";

const key = "A".repeat(43);

describe("encryptText", () => {
    it("writes a version and a different result each time", async () => {
        const first = await encryptText({ text: "secret", key });

        expect(first).toMatch(/^v1\.[A-Za-z0-9_-]+$/);
        expect(await encryptText({ text: "secret", key })).not.toBe(first);
    });

    it("writes the nonce and then AES-256-GCM, with the context", async () => {
        const encrypted = await encryptText({
            text: "secret",
            key,
            context: "c",
        });
        const bytes = Buffer.from(encrypted.slice(3), "base64url");
        const imported = await crypto.subtle.importKey(
            "raw",
            Buffer.from(key, "base64url"),
            "AES-GCM",
            false,
            ["decrypt"],
        );
        const text = await crypto.subtle.decrypt(
            {
                name: "AES-GCM",
                iv: bytes.subarray(0, 12),
                additionalData: new TextEncoder().encode("c"),
            },
            imported,
            bytes.subarray(12),
        );

        expect(new TextDecoder().decode(text)).toBe("secret");
    });

    it.each(["", "short", "A".repeat(64), "not base64 at all!"])(
        "rejects the key %j",
        async (wrong) => {
            await expect(
                encryptText({ text: "a", key: wrong }),
            ).rejects.toThrow(
                new RangeError(
                    "encryptText: key must be 32 bytes as Base64 text, such as generateEncryptionKey returns",
                ),
            );
        },
    );
});
