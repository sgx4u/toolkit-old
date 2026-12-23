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

describe("findPhoneNumbers next to other figures", () => {
    it.each([
        ["Call 201-555-0123 24 hours a day", ["201-555-0123"]],
        ["201-555-0123 (2 lines)", ["201-555-0123"]],
        ["Call +44 20 7946 0958 (9am-5pm)", ["+44 20 7946 0958"]],
        ["Room 12 201-555-0123", ["201-555-0123"]],
        ["Suite 200 (201) 555-0123", ["(201) 555-0123"]],
        ["(201) 555-0123 (201) 555-0124", ["(201) 555-0123", "(201) 555-0124"]],
        ["201-555-0123 (2", ["201-555-0123"]],
        ["1) 201-555-0123", ["201-555-0123"]],
        ["12) +1 201 555 0123", ["+1 201 555 0123"]],
    ])("finds the numbers of %j", (text, expected) => {
        expect(find(text)).toEqual(expected);
    });

    it.each([
        ["(201)\u200e 555-0123", "(201)\u200e 555-0123", "+12015550123"],
        ["+44 \u200f20 7946 0958", "+44 \u200f20 7946 0958", "+442079460958"],
        ["+49 \u200e30 123456", "+49 \u200e30 123456", "+4930123456"],
        ["\u202a+44 20 7946 0958\u202c", "+44 20 7946 0958", "+442079460958"],
        ["Fax \u200e 201-555-0123 \u200e 24", "201-555-0123", "+12015550123"],
    ])("reads through direction marks in %j", (text, found, e164) => {
        expect(
            findPhoneNumbers({ text, countries: ["US", "DE"] }),
        ).toMatchObject([{ text: found, e164 }]);
    });

    const countries = ["US", "GB", "DE", "AT", "FR", "IN", "CH", "AR", "CN"];

    it.each([
        "4111 1111 1111 1111",
        "Card 4111 1111 1111 1111 exp 12/27",
        "3782 822463 10005",
        "4111-2015-5501-2345",
        "Order 112-7654321-1234567",
        "Order number 20241231123456789",
        "Total $1,299.00",
        "Total 1.299.999,00 EUR",
        "Summe 1 299 999,00",
        "Server 192.168.100.200",
        "Ping 10.0.0.1 and 255.255.255.0.",
        "Am 05.01.2024",
        "Am 05.01.2024.",
        "Bis 5.1.24",
        "Date: 2024.01.05",
        "05.01.2024 - 07.01.2024",
    ])("finds nothing in %j", (text) => {
        expect(find(text, countries)).toEqual([]);
    });

    it("finds no dotted date of any day", () => {
        const dates: string[] = [];
        for (let year = 2020; year <= 2027; year += 1) {
            for (let month = 1; month <= 12; month += 1) {
                for (let day = 1; day <= 28; day += 1) {
                    const parts = [day, month].map((part) =>
                        String(part).padStart(2, "0"),
                    );
                    dates.push(`Am ${parts.join(".")}.${year}.`);
                }
            }
        }
        expect(find(dates.join("\n"), ["DE", "AT"])).toEqual([]);
    });

    it("keeps numbers written with dots", () => {
        expect(find("022.123.45.67", ["CH"])).toEqual(["022.123.45.67"]);
        expect(find("Tel 201.555.0123.")).toEqual(["201.555.0123"]);
    });
});
