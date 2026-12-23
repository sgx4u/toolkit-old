import { describe, expect, it } from "vitest";
import { formatBytes } from "./format-bytes.js";

describe("formatBytes", () => {
    it.each([
        [0, "0 B"],
        [999, "999 B"],
        [1000, "1 kB"],
        [1_500_000, "1.5 MB"],
        [999_999, "1 MB"],
        [-2000, "-2 kB"],
        [1e21, "1,000 EB"],
    ])("writes %s", (bytes, text) => {
        expect(formatBytes(bytes)).toBe(text);
    });

    it("takes options", () => {
        expect(formatBytes({ bytes: 1536, binary: true })).toBe("1.5 KiB");
        expect(formatBytes({ bytes: 1234, locale: "de" })).toBe("1,23 kB");
        expect(formatBytes({ bytes: 1234, maximumFractionDigits: 0 })).toBe(
            "1 kB",
        );
    });

    it("has no answer for bad input", () => {
        expect(formatBytes(Number.NaN)).toBeUndefined();
        expect(formatBytes({ bytes: 1, locale: "en_US" })).toBeUndefined();
        expect(
            formatBytes({ bytes: 1, maximumFractionDigits: -1 }),
        ).toBeUndefined();
        for (const maximumFractionDigits of [1.5, 21]) {
            expect(
                formatBytes({ bytes: 1234, maximumFractionDigits }),
            ).toBeUndefined();
        }
    });
});
