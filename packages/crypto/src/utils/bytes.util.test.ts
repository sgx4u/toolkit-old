import { describe, expect, it } from "vitest";
import { toBytes } from "./bytes.util.js";

describe("toBytes", () => {
    it("copies bytes and writes text as UTF-8", () => {
        const bytes = new Uint8Array([1, 2]);
        const copy = toBytes(bytes);
        copy[0] = 9;

        expect(bytes[0]).toBe(1);
        expect(toBytes(bytes.buffer)).toEqual(bytes);
        expect(toBytes("é")).toEqual(new Uint8Array([195, 169]));
    });
});
