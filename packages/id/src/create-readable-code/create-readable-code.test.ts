import { describe, expect, it } from "vitest";
import { parseReadableCode } from "../parse-readable-code/parse-readable-code.js";
import { createReadableCode } from "./create-readable-code.js";

const zeros = (byteLength: number): Uint8Array => new Uint8Array(byteLength);

describe("createReadableCode", () => {
    it("gives two groups of four by default", () => {
        const code = createReadableCode();

        expect(code).toMatch(/^[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/);
        expect(parseReadableCode(code)).toBe(code.replace("-", ""));
    });

    it("groups as asked", () => {
        expect(
            createReadableCode({ length: 5, groupSize: 2, random: zeros }),
        ).toBe("00-00-0");
        expect(createReadableCode({ groupSize: 100, random: zeros })).toBe(
            "00000000",
        );
    });

    it("adds a check character the parser accepts", () => {
        for (let index = 0; index < 100; index += 1) {
            const options = { length: 12, hasCheckCharacter: true };

            expect(
                parseReadableCode({
                    text: createReadableCode(options),
                    ...options,
                }),
            ).toHaveLength(12);
        }
    });

    it.each([
        { length: 0 },
        { length: 129 },
        { length: 1, hasCheckCharacter: true },
        { groupSize: 0 },
        { groupSize: Number.NaN },
    ])("refuses %j", (options) => {
        expect(() => createReadableCode(options)).toThrow(RangeError);
    });
});
