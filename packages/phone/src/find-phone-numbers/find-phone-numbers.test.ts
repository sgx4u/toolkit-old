import { describe, expect, it } from "vitest";
import { findPhoneNumbers } from "./find-phone-numbers.js";

/** The text of each match. */
function find(text: string, countries: string[] = ["US"]): string[] {
    return findPhoneNumbers({ text, countries }).map((match) => match.text);
}

describe("findPhoneNumbers", () => {
    it("gives the text, the E.164 form and the position", () => {
        const text = "Call +44 20 7946 0958 or (201) 555-0123.";
        const matches = findPhoneNumbers({ text, countries: ["US"] });
        expect(matches).toEqual([
            {
                text: "+44 20 7946 0958",
                e164: "+442079460958",
                start: 5,
                end: 21,
            },
            {
                text: "(201) 555-0123",
                e164: "+12015550123",
                start: 25,
                end: 39,
            },
        ]);
    });

    it("finds only numbers with a plus without countries", () => {
        expect(
            findPhoneNumbers({ text: "(201) 555-0123 or +12015550124" }),
        ).toMatchObject([{ e164: "+12015550124" }]);
    });

    it("tries the countries in order", () => {
        expect(
            findPhoneNumbers({
                text: "Ring 020 7946 0958",
                countries: ["US", "GB"],
            }),
        ).toMatchObject([{ e164: "+442079460958" }]);
    });

    it.each([
        ["201-555-0123, 201-555-0124", 2],
        ["201-555-0123 / 201-555-0124", 2],
        ["201-555-0123\t201-555-0124", 2],
        ["201-555-0123\n201-555-0124", 2],
        ["201-555-0123  201-555-0124", 2],
        ["+12015550123 +12015550124", 2],
        ["At 10:30 call 201-555-0123 10:45", 1],
        ["12/05 201-555-0123 24/7", 1],
        ["(call 201-555-0123)", 1],
        ["(+1 201 555 0123)", 1],
        ["Tel.201-555-0123", 1],
        ["201-555-0123 ext. 5", 1],
        ["201-555-0123x5", 1],
        ["\u7535\u8bdd+86 138 0013 8000\u3002", 1],
        ["Mobile: +1\u00a0201\u00a0555\u20110123", 1],
    ])("finds the numbers of %j", (text, count) => {
        expect(find(text)).toHaveLength(count);
    });

    it.each([
        "4111 1111 1111 1111",
        "4111-2015-5501-2345",
        "ID A2015550123",
        "2015550123abc",
        "user_2015550123",
        "2015550123@example.com",
        "$2015550123",
        "Version 1.2.3",
        "",
        "no numbers here",
    ])("finds nothing in %j", (text) => {
        expect(find(text)).toEqual([]);
    });

    it("does not take a slashed area code for a date", () => {
        expect(find("Bel 02/511 12 12", ["BE"])).toEqual(["02/511 12 12"]);
        expect(find("Line 1:201-555-0123")).toEqual(["201-555-0123"]);
    });

    it("finds nothing for an unknown country", () => {
        expect(find("201-555-0123", ["ZZ"])).toEqual([]);
    });
});
