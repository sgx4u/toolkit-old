import { describe, expect, it } from "vitest";
import { readAlphabet, readRandomBytes } from "./random.util.js";

describe("random utilities", () => {
    it("fills more bytes than one call of the source gives", () => {
        const bytes = readRandomBytes({
            byteLength: 70_000,
            functionName: "f",
        });

        expect(bytes).toHaveLength(70_000);
        expect(bytes.subarray(66_000).some((byte) => byte !== 0)).toBe(true);
    });

    it("splits an alphabet by character", () => {
        expect(readAlphabet({ alphabet: "a😀", functionName: "f" })).toEqual([
            "a",
            "😀",
        ]);
    });
});
