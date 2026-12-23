import { describe, expect, it } from "vitest";
import { decodeBase62 } from "./decode-base62.js";

describe("decodeBase62", () => {
    it("reads a number, leading zeros included", () => {
        expect(decodeBase62("004C92")).toBe(1000000n);
    });

    it("reads bytes of a given length", () => {
        expect(decodeBase62({ text: "001", byteLength: 2 })).toEqual(
            new Uint8Array([0, 1]),
        );
        expect(decodeBase62({ text: "", byteLength: 0 })).toEqual(
            new Uint8Array(0),
        );
    });

    it("gives undefined for text the bytes cannot hold", () => {
        expect(decodeBase62("")).toBeUndefined();
        expect(decodeBase62("a-b")).toBeUndefined();
        expect(decodeBase62({ text: "01", byteLength: 2 })).toBeUndefined();
        expect(decodeBase62({ text: "zz", byteLength: 1 })).toBeUndefined();
        expect(decodeBase62({ text: "0-", byteLength: 1 })).toBeUndefined();
        expect(decodeBase62({ text: "0", byteLength: 1e12 })).toBeUndefined();
    });

    it.each([-1, 1.5, Number.NaN])("refuses byteLength %s", (byteLength) => {
        expect(() => decodeBase62({ text: "", byteLength })).toThrow(
            RangeError,
        );
    });
});
