import { describe, expect, it } from "vitest";
import { parseBytes } from "./parse-bytes.js";

describe("parseBytes", () => {
    it.each([
        ["500B", 500],
        ["1 byte", 1],
        ["2 bytes", 2],
        ["1.34 kB", 1340],
        ["1.5 MB", 1_500_000],
        ["16.15 mb", 16_150_000],
        ["1 KiB", 1024],
        [".5 GiB", 536_870_912],
        [" 3 TB ", 3e12],
    ])("reads %j", (text, bytes) => {
        expect(parseBytes(text)).toBe(bytes);
    });

    it("counts in 1024 when asked", () => {
        expect(parseBytes({ text: "4GB", binary: true })).toBe(4294967296);
    });

    it.each(["", "5", "MB", "-1 kB", "1 XB", "1,5 MB", "1 kbit"])(
        "refuses %j",
        (text) => {
            expect(parseBytes(text)).toBeUndefined();
        },
    );

    it("has no answer past the number range", () => {
        expect(parseBytes(`${"9".repeat(400)} EB`)).toBeUndefined();
    });
});
