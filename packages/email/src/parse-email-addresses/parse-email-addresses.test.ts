import { describe, expect, it } from "vitest";
import { parseEmailAddresses } from "./parse-email-addresses.js";

const jane = { name: "Jane Doe", address: "jane@x.com" };
const bob = { address: "bob@y.org" };

describe("parseEmailAddresses", () => {
    it.each([
        "Jane Doe <jane@x.com>, bob@y.org",
        "Jane Doe <jane@x.com>; bob@y.org;",
        "Jane Doe <jane@x.com>\r\nbob@y.org\r\n",
        "Jane Doe <jane@x.com>\n\n  bob@y.org",
        " ,, Jane Doe<jane@x.com> ;; <bob@y.org> ",
        "To: Jane Doe <jane@x.com>, <mailto:bob@y.org>",
        '"Jane Doe" <jane@x.com>, mailto:bob@y.org',
        "'Jane Doe' <jane@x.com>, 'bob@y.org' <bob@y.org>",
        "jane@x.com (Jane Doe), bob@y.org <bob@y.org>",
        "Jane Doe (Sales (EU)) <jane@x.com>, bob@y.org",
        "Jane\r\n Doe\r\n <jane@x.com>,\r\n bob@y.org",
        '"Jane Doe"\n<jane@x.com>\nbob@y.org',
    ])("reads %j", (text) => {
        expect(parseEmailAddresses(text)).toEqual({
            addresses: [jane, bob],
            invalid: [],
        });
    });

    it.each([
        ['"Doe, Jane; (x)" <jane@x.com>', "Doe, Jane; (x)"],
        ['"Jane \\"JD\\" Doe" <jane@x.com>', 'Jane "JD" Doe'],
        ["Doe, Jane <jane@x.com>", "Doe, Jane"],
        ["山田 太郎 <jane@x.com>", "山田 太郎"],
    ])("reads the name of %j", (text, name) => {
        expect(parseEmailAddresses(text).addresses).toEqual([
            { name, address: "jane@x.com" },
        ]);
    });

    it("reads an Outlook paste with unquoted commas in names", () => {
        expect(
            parseEmailAddresses(
                "Doe, Jane <jane@x.com>; Roe, Rick <rick@x.com>",
            ),
        ).toEqual({
            addresses: [
                { name: "Doe, Jane", address: "jane@x.com" },
                { name: "Roe, Rick", address: "rick@x.com" },
            ],
            invalid: [],
        });
    });

    it("puts the group name on the addresses of a group", () => {
        expect(
            parseEmailAddresses(
                "undisclosed-recipients:;, Team: jane@x.com, Bob <bob@y.org>; c@d.co",
            ),
        ).toEqual({
            addresses: [
                { address: "jane@x.com", group: "Team" },
                { name: "Bob", address: "bob@y.org", group: "Team" },
                { address: "c@d.co" },
            ],
            invalid: [],
        });
    });

    it.each([
        ["nope, bob@y.org", ["nope"]],
        ["Jane [mailto:jane@x.com], bob@y.org", ["Jane [mailto:jane@x.com]"]],
        ["bob@y.org, nope", ["nope"]],
        ["bob@y.org; Jane Doe; x@localhost", ["Jane Doe", "x@localhost"]],
        ["nope,\nbob@y.org", ["nope"]],
        ["nope\nbob@y.org", ["nope"]],
        ["one, two, bob@y.org", ["one", "two"]],
        ["Jane <jane>, bob@y.org", ["Jane <jane>"]],
        ["Doe, Jane <jane>, bob@y.org", ["Doe, Jane <jane>"]],
        ["nope, <jane>, bob@y.org", ["nope", "<jane>"]],
        ["Jane <>, bob@y.org", ["Jane <>"]],
        ["<a@b.co> <c@d.co>, bob@y.org", ["<a@b.co> <c@d.co>"]],
        ["<a@b.co> junk, bob@y.org", ["<a@b.co> junk"]],
        ["a@b.co c@d.co, bob@y.org", ["a@b.co c@d.co"]],
        ["<jane@x.com, bob@y.org", ["<jane@x.com"]],
        ['"Jane <jane@x, bob@y.org', ['"Jane <jane@x']],
        ["(jane@x, bob@y.org", ["(jane@x"]],
    ])("reports what %j holds that is not an address", (text, invalid) => {
        expect(parseEmailAddresses(text)).toEqual({
            addresses: [bob],
            invalid,
        });
    });

    it("does not join an address to the line that starts with `<`", () => {
        expect(parseEmailAddresses("bob@y.org\n<jane@x.com>")).toEqual({
            addresses: [bob, { address: "jane@x.com" }],
            invalid: [],
        });
    });

    it("reads a surname only when the next line is indented", () => {
        const named = { name: "Bob", address: "bob@y.org" };

        expect(parseEmailAddresses("alice,\nBob <bob@y.org>")).toEqual({
            addresses: [named],
            invalid: ["alice"],
        });
        expect(parseEmailAddresses("alice,\r\n\r\n Bob <bob@y.org>")).toEqual({
            addresses: [named],
            invalid: ["alice"],
        });
        expect(parseEmailAddresses("Doe,\r\n Jane <jane@x.com>")).toEqual({
            addresses: [{ name: "Doe, Jane", address: "jane@x.com" }],
            invalid: [],
        });
    });

    it.each(["", "   ", ",;\n", "(just a note)"])(
        "gives nothing for %j",
        (text) => {
            expect(parseEmailAddresses(text)).toEqual({
                addresses: [],
                invalid: [],
            });
        },
    );

    it("keeps repeated addresses", () => {
        expect(parseEmailAddresses("bob@y.org, bob@y.org").addresses).toEqual([
            bob,
            bob,
        ]);
    });
});
