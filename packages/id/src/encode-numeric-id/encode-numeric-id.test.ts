import { describe, expect, it } from "vitest";
import { ID_ALPHABETS } from "../constants/id-alphabets.constant.js";
import { decodeNumericId } from "../decode-numeric-id/decode-numeric-id.js";
import { encodeNumericId } from "./encode-numeric-id.js";

describe("encodeNumericId", () => {
    it("writes neighbours that look unrelated", () => {
        expect([1234, 1235].map((id) => encodeNumericId({ id }))).toEqual([
            "fcNKNl",
            "4Uxmki",
        ]);
    });

    it.each([
        { alphabet: ID_ALPHABETS.base62, minimumLength: 1 },
        { alphabet: ID_ALPHABETS.digits, minimumLength: 3 },
        { alphabet: "ab", minimumLength: 1 },
        { alphabet: "xyz", minimumLength: 6 },
    ])("gives each number its own text with %j", (options) => {
        const texts = Array.from({ length: 2000 }, (_, id) => {
            const text = encodeNumericId({ id, ...options });
            expect(decodeNumericId({ text, ...options })).toBe(id);

            return text;
        });

        expect(new Set(texts).size).toBe(2000);
    });

    it("writes the largest numbers", () => {
        for (const id of [Number.MAX_SAFE_INTEGER, 2n ** 64n - 1n]) {
            const text = encodeNumericId({ id });

            expect(decodeNumericId({ text })).toBe(id);
        }
    });

    it("writes the same text for a number and a bigint", () => {
        expect(encodeNumericId({ id: 7n })).toBe(encodeNumericId({ id: 7 }));
    });

    it.each([-1, 1.5, Number.NaN, 2 ** 53, -1n, 2n ** 64n])(
        "refuses id %s",
        (id) => {
            expect(() => encodeNumericId({ id })).toThrow(RangeError);
        },
    );

    it("refuses bad options", () => {
        expect(() => encodeNumericId({ id: 1, minimumLength: 0 })).toThrow(
            RangeError,
        );
        expect(() => encodeNumericId({ id: 1, minimumLength: 65 })).toThrow(
            RangeError,
        );
        expect(() => encodeNumericId({ id: 1, alphabet: "a" })).toThrow(
            RangeError,
        );
    });
});
