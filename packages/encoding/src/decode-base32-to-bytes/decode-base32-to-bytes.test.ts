import { describe, expect, it } from "vitest";
import { encodeBase32 } from "../encode-base32/encode-base32.js";
import { decodeBase32ToBytes } from "./decode-base32-to-bytes.js";

describe("decodeBase32ToBytes", () => {
    it("reads every length back", () => {
        for (let length = 0; length <= 20; length += 1) {
            const bytes = Uint8Array.from(
                { length },
                (_, index) => (index * 97 + 200) % 256,
            );
            const encoded = encodeBase32(bytes);
            expect(decodeBase32ToBytes(encoded)).toEqual(bytes);
            expect(decodeBase32ToBytes(encoded.replace(/=/g, ""))).toEqual(
                bytes,
            );
        }
    });

    it("reads a secret as an authenticator app shows it", () => {
        expect(decodeBase32ToBytes("jbsw y3dp ehpk 3pxp\n")).toEqual(
            decodeBase32ToBytes("JBSWY3DPEHPK3PXP"),
        );
        expect(decodeBase32ToBytes("jbsw y3dp ehpk 3pxp")).toHaveLength(10);
    });

    it("returns undefined for text that is not Base32", () => {
        for (const text of [
            "01",
            "A",
            "ABC",
            "ABCDEF",
            "MY=",
            "=",
            "MY=A",
            "M-Y",
            "\u017f\u017f",
        ]) {
            expect(decodeBase32ToBytes(text)).toBeUndefined();
        }
    });
});
