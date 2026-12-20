import { describe, expect, it } from "vitest";
import {
    decodeBase64Bytes,
    decodeHexText,
    decodeUtf8,
    encodeBase64Bytes,
    encodeHexText,
    encodeUtf8,
    isHexText,
    isHexTextOfLength,
} from "./encoding.util.js";

describe("encoding", () => {
    it("round-trips Base64 bytes and hex text", () => {
        expect(
            encodeBase64Bytes({
                bytes: new Uint8Array([104, 105]),
                urlSafe: false,
            }),
        ).toBe("aGk=");
        expect(decodeBase64Bytes({ text: "aGk=", urlSafe: false })).toEqual(
            new Uint8Array([104, 105]),
        );
        expect(encodeHexText("A")).toBe("41");
        expect(decodeHexText("41")).toBe("A");
        expect(decodeUtf8(encodeUtf8("A"))).toBe("A");
        expect(decodeUtf8(new Uint8Array([0xff]))).toBeUndefined();
        expect(decodeHexText("4")).toBeUndefined();
        expect(decodeHexText("zz")).toBeUndefined();
        expect(decodeBase64Bytes({ text: "aGk", urlSafe: true })).toEqual(
            new Uint8Array([104, 105]),
        );
        expect(
            encodeBase64Bytes({
                bytes: new Uint8Array([104, 105]),
                urlSafe: true,
            }),
        ).toBe("aGk");
        expect(
            encodeBase64Bytes({ bytes: new Uint8Array([97]), urlSafe: false }),
        ).toBe("YQ==");
        expect(
            encodeBase64Bytes({
                bytes: new Uint8Array([97, 98]),
                urlSafe: false,
            }),
        ).toBe("YWI=");
        expect(isHexText("deadBEEF")).toBe(true);
        expect(isHexText("")).toBe(false);
        expect(isHexTextOfLength("aa", 2)).toBe(true);
        expect(isHexTextOfLength("aa", 3)).toBe(false);
    });
});
