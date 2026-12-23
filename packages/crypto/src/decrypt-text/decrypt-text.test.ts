import { describe, expect, it } from "vitest";
import { encryptBytes } from "../encrypt-bytes/encrypt-bytes.js";
import { encryptText } from "../encrypt-text/encrypt-text.js";
import { decryptText } from "./decrypt-text.js";

const key = "A".repeat(43);
const newKey = "H".repeat(43);

describe("decryptText", () => {
    it.each(["secret", "", "héllo 👋", "\uFEFFmarked", "x".repeat(100_000)])(
        "gives the text back (%#)",
        async (text) => {
            const encrypted = await encryptText({ text, key });

            expect(await decryptText({ encrypted, key })).toBe(text);
        },
    );

    it("reads a standard Base64 key", async () => {
        const encrypted = await encryptText({ text: "a", key });
        const padded = Buffer.from(key, "base64url").toString("base64");

        expect(await decryptText({ encrypted, key: padded })).toBe("a");
    });

    it("needs the same context", async () => {
        const encrypted = await encryptText({
            text: "a",
            key,
            context: "user:1",
        });

        expect(await decryptText({ encrypted, key, context: "user:1" })).toBe(
            "a",
        );
        expect(
            await decryptText({ encrypted, key, context: "user:2" }),
        ).toBeUndefined();
        expect(await decryptText({ encrypted, key })).toBeUndefined();
    });

    it("tries the old keys", async () => {
        const encrypted = await encryptText({ text: "a", key });

        expect(await decryptText({ encrypted, key: newKey })).toBeUndefined();
        expect(
            await decryptText({ encrypted, key: newKey, oldKeys: [key] }),
        ).toBe("a");
    });

    it("refuses a change to any byte", async () => {
        const bytes = Buffer.from(
            (await encryptText({ text: "abc", key })).slice(3),
            "base64url",
        );
        for (let index = 0; index < bytes.length; index += 1) {
            const changed = Buffer.from(bytes);
            changed[index]! ^= 1;

            expect(
                await decryptText({
                    encrypted: `v1.${changed.toString("base64url")}`,
                    key,
                }),
            ).toBeUndefined();
        }
    });

    it.each(["", "v1.", "v1.AAAA", "v2.AAAA", "v1.!!!", "plain text"])(
        "gives undefined for %j",
        async (encrypted) => {
            expect(await decryptText({ encrypted, key })).toBeUndefined();
        },
    );

    it("gives undefined for bytes that are not text", async () => {
        const bytes = await encryptBytes({ bytes: new Uint8Array([255]), key });
        const encrypted = `v1.${Buffer.from(bytes.subarray(1)).toString("base64url")}`;

        expect(await decryptText({ encrypted, key })).toBeUndefined();
    });

    it("rejects a wrong key, old ones included", async () => {
        await expect(decryptText({ encrypted: "x", key: "x" })).rejects.toThrow(
            /^decryptText: key/,
        );
        await expect(
            decryptText({ encrypted: "x", key, oldKeys: ["x"] }),
        ).rejects.toThrow(/^decryptText: oldKeys/);
    });
});
