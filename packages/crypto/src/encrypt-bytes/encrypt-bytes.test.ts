import { describe, expect, it } from "vitest";
import { encryptBytes } from "./encrypt-bytes.js";

const key = "A".repeat(43);

describe("encryptBytes", () => {
    it("adds 29 bytes and does not change its input", async () => {
        const bytes = new Uint8Array([1, 2, 3]);
        const encrypted = await encryptBytes({ bytes, key });

        expect(encrypted).toHaveLength(32);
        expect(encrypted[0]).toBe(1);
        expect(bytes).toEqual(new Uint8Array([1, 2, 3]));
    });

    it("rejects a wrong key", async () => {
        await expect(
            encryptBytes({ bytes: new Uint8Array(), key: "x" }),
        ).rejects.toThrow(/^encryptBytes: key/);
    });
});
