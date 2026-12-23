import { describe, expect, it } from "vitest";
import { decryptWithKeys, encryptWithKey } from "./encryption.util.js";

const key = "A".repeat(43);

describe("encryption utils", () => {
    it("reads what it wrote", async () => {
        const bytes = new Uint8Array([7]);
        const encrypted = await encryptWithKey({
            functionName: "f",
            bytes,
            key,
            context: "c",
        });

        expect(
            await decryptWithKeys({
                functionName: "f",
                encrypted,
                key,
                oldKeys: [],
                context: "c",
            }),
        ).toEqual(bytes);
    });
});
