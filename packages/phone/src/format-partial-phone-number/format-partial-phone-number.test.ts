import { describe, expect, it } from "vitest";
import { formatPhoneNumber } from "../format-phone-number/format-phone-number.js";
import { formatPartialPhoneNumber } from "./format-partial-phone-number.js";

/** What the field shows after each key of `typed`. */
function type(typed: string, country?: string): string[] {
    return [...typed].map((_, index) =>
        formatPartialPhoneNumber({
            text: typed.slice(0, index + 1),
            ...(country === undefined ? {} : { country }),
        }),
    );
}

describe("formatPartialPhoneNumber", () => {
    it("groups a United States number key by key", () => {
        expect(type("2015550123", "US")).toEqual([
            "2",
            "20",
            "(201)",
            "(201) 5",
            "(201) 55",
            "(201) 555",
            "(201) 555-0",
            "(201) 555-01",
            "(201) 555-012",
            "(201) 555-0123",
        ]);
        expect(
            formatPartialPhoneNumber({ text: "1201555", country: "us" }),
        ).toBe("1 (201) 555");
    });

    it("groups with and without the trunk prefix", () => {
        expect(
            formatPartialPhoneNumber({ text: "02079460", country: "GB" }),
        ).toBe("020 7946 0");
        expect(
            formatPartialPhoneNumber({ text: "2079460958", country: "GB" }),
        ).toBe("20 7946 0958");
        expect(
            formatPartialPhoneNumber({ text: "88001234567", country: "RU" }),
        ).toBe("8 (800) 123-45-67");
    });

    it("takes a trunk prefix that only the format rules write", () => {
        expect(
            formatPartialPhoneNumber({ text: "80293430682", country: "BY" }),
        ).toBe("8 029 343-06-82");
        expect(
            formatPartialPhoneNumber({ text: "88001234567", country: "BY" }),
        ).toBe("8 800 123 4567");
        expect(
            formatPartialPhoneNumber({ text: "060357996", country: "GA" }),
        ).toBe("060 35 79 96");
    });

    it("keeps the digits of a rule with groups of several lengths", () => {
        expect(
            formatPartialPhoneNumber({ text: "0812345678", country: "ID" }),
        ).toBe("0812-345-678");
    });

    it("groups an international number once the calling code is complete", () => {
        expect(type("+44207")).toEqual([
            "+",
            "+4",
            "+44",
            "+44 2",
            "+44 20",
            "+44 20 7",
        ]);
        expect(formatPartialPhoneNumber({ text: "+1 (416) 555" })).toBe(
            "+1 416 555",
        );
        expect(formatPartialPhoneNumber({ text: "+80012345" })).toBe(
            "+800 1234 5",
        );
    });

    it("writes a complete number as formatPhoneNumber does", () => {
        for (const text of [
            "+12015550123",
            "+442079460958",
            "+918123456789",
            "+4930123456",
            "+33123456789",
            "+80012345678",
        ]) {
            expect(formatPartialPhoneNumber({ text })).toBe(
                formatPhoneNumber({ text, format: "international" }),
            );
        }
    });

    it("reads its own output again, and other scripts", () => {
        expect(
            formatPartialPhoneNumber({ text: "(201) 555-01", country: "US" }),
        ).toBe("(201) 555-01");
        expect(
            formatPartialPhoneNumber({
                text: "\uff12\uff10\uff11abc555",
                country: "US",
            }),
        ).toBe("(201) 555");
    });

    it("leaves the digits ungrouped when no rule fits", () => {
        expect(formatPartialPhoneNumber({ text: "201555" })).toBe("201555");
        expect(
            formatPartialPhoneNumber({ text: "201555", country: "ZZ" }),
        ).toBe("201555");
        expect(
            formatPartialPhoneNumber({ text: "201555012345", country: "US" }),
        ).toBe("201555012345");
        expect(
            formatPartialPhoneNumber({ text: "1".repeat(40), country: "US" }),
        ).toBe("1".repeat(40));
        expect(formatPartialPhoneNumber({ text: "+999123" })).toBe("+999123");
        expect(formatPartialPhoneNumber({ text: "", country: "US" })).toBe("");
    });
});
