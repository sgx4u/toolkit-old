import { describe, expect, it } from "vitest";
import { restoreText } from "../restore-text/restore-text.js";
import { redactText } from "./redact-text.js";

// An empty piece inside the fake token, so that secret scanners do not read
// it as a real key.
const cut = "";
const token = `gh${cut}p_abcdefghijklmnopqrstuvwxyz1234567890`;

describe("redactText", () => {
    it.each([
        ["Mail jane@example.com.", "Mail [EMAIL_1]."],
        ["'jane.doe+x@mail.example.co.uk'", "'[EMAIL_1]'"],
        ["Card 4111 1111 1111 1111 12/26", "Card [CREDIT_CARD_1] 12/26"],
        ["Card 4242424242424242", "Card [CREDIT_CARD_1]"],
        ["Amex 3782 822463 10005", "Amex [CREDIT_CARD_1]"],
        ["Host 10.0.0.1:8080.", "Host [IP_ADDRESS_1]:8080."],
        ["Host 2001:db8::1: down", "Host [IP_ADDRESS_1]: down"],
        ["Ring +91 98765 43210 2 times", "Ring [PHONE_NUMBER_1] 2 times"],
        ["Ring +1 (202) 555-0147.", "Ring [PHONE_NUMBER_1]."],
        ["Aadhaar 2341 2341 2346", "Aadhaar [AADHAAR_1]"],
        ["Aadhaar 234123412346", "Aadhaar [AADHAAR_1]"],
        ["PAN AAPPV8261K", "PAN [PAN_1]"],
        ["Pay jane.doe@okaxis.", "Pay [UPI_ID_1]."],
        [`key ${token}`, "key [SECRET_1]"],
    ])("redacts %j", (text, expected) => {
        expect(redactText(text).text).toBe(expected);
    });

    it.each([
        "",
        "No personal data here, 2026-12-23 at 10:30.",
        "Order 4111 1111 1111 1112",
        "version 1.2.3 and std::vector",
        "Call 98765 43210",
        "pan aappv8261k",
        "Aadhaar 2341 2341 2345",
        "user@host.x",
    ])("leaves %j", (text) => {
        expect(redactText(text)).toEqual({ text, vault: {}, findings: [] });
    });

    it("finds national numbers of the named countries", () => {
        const options = { phoneCountries: ["US", "IN"] };
        expect(
            redactText({
                text: "Call (202) 555-0147 or 98765 43210",
                ...options,
            }).text,
        ).toBe("Call [PHONE_NUMBER_1] or [PHONE_NUMBER_2]");
        expect(redactText({ text: "PIN 123456", ...options }).findings).toEqual(
            [],
        );
    });

    it("gives one value one placeholder and continues a vault", () => {
        const first = redactText("a@b.co and c@d.co and a@b.co");
        expect(first.text).toBe("[EMAIL_1] and [EMAIL_2] and [EMAIL_1]");
        const vault = Object.freeze(first.vault);
        const second = redactText({ text: "c@d.co, e@f.co", vault });
        expect(second.text).toBe("[EMAIL_2], [EMAIL_3]");
        expect(Object.keys(second.vault)).toHaveLength(3);
        expect(Object.keys(vault)).toHaveLength(2);
    });

    it("skips a placeholder the text already holds", () => {
        expect(redactText("[EMAIL_1] a@b.co").text).toBe("[EMAIL_1] [EMAIL_2]");
    });

    it("reports where each value was", () => {
        expect(redactText("to a@b.co").findings).toEqual([
            { kind: "email", start: 3, end: 9, replacement: "[EMAIL_1]" },
        ]);
    });

    it("finds only the named kinds", () => {
        const text = "a@b.co 10.0.0.1";
        expect(redactText({ text, kinds: ["ipAddress"] }).text).toBe(
            "a@b.co [IP_ADDRESS_1]",
        );
        expect(redactText({ text, kinds: [] }).text).toBe(text);
    });

    it("uses a replacement and keeps the vault empty", () => {
        const result = redactText({
            text: "a@b.co",
            replacement: (kind, value) => `<${kind} ${value.length}>`,
        });
        expect(result.text).toBe("<email 6>");
        expect(result.vault).toEqual({});
    });

    it("runs a caller's detector and skips a range outside the text", () => {
        const result = redactText({
            text: "id EMP-42",
            detectors: [
                {
                    kind: "employeeId",
                    find: () => [
                        { start: 3, end: 9 },
                        { start: 5, end: 99 },
                        { start: Number.NaN, end: 2 },
                    ],
                },
            ],
        });
        expect(result.text).toBe("id [EMPLOYEE_ID_1]");
    });

    it("keeps the earliest, then the longest, of overlapping values", () => {
        const detectors = [
            { kind: "short", find: () => [{ start: 0, end: 3 }] },
        ];
        expect(redactText({ text: "a@b.co", detectors }).text).toBe(
            "[EMAIL_1]",
        );
    });
});

describe("redactText, more kinds", () => {
    it.each([
        ["IBAN GB82 WEST 1234 5698 7654 32 and more", "IBAN [IBAN_1] and more"],
        ["to DE89370400440532013000.", "to [IBAN_1]."],
        ["GB82 WEST 1234 5698 7654 33", "GB82 WEST 1234 5698 7654 33"],
        ["SSN 123-45-6789", "SSN [SSN_1]"],
        ["SSN 123 45 6789", "SSN [SSN_1]"],
        ["no 000-12-3456 here", "no 000-12-3456 here"],
        ["mac 00:1A:2b:3C:4d:5E.", "mac [MAC_ADDRESS_1]."],
        ["mac:00-1a-2b-3c-4d-5e", "mac:[MAC_ADDRESS_1]"],
        ["cisco 001a.2b3c.4d5e", "cisco [MAC_ADDRESS_1]"],
        ["card 4111\u00a01111\u00a01111\u00a01111", "card [CREDIT_CARD_1]"],
        ["SSN 123\u202f45\u202f6789", "SSN [SSN_1]"],
    ])("redacts %s", (text, expected) => {
        expect(redactText(text).text).toBe(expected);
    });

    it("keeps the no-break spaces in the vault", () => {
        const card = "4111\u00a01111\u00a01111\u00a01111";
        expect(redactText(card).vault).toEqual({ "[CREDIT_CARD_1]": card });
    });

    it.each([
        [
            "postgres://admin:hunter2@db.example.com/app",
            "postgres://admin:[SECRET_1]@db.example.com/app",
        ],
        [
            "postgres://admin:hunter2@db/app",
            "postgres://admin:[SECRET_1]@db/app",
        ],
        ["ssh://git@github.com/a", "ssh://git@github.com/a"],
        ["ftp://jane@example.com:pw@host", "ftp://[EMAIL_1]:[SECRET_1]@host"],
        ["mailto:jane@example.com", "mailto:[EMAIL_1]"],
        [
            "see https://x.example jane@example.com",
            "see https://x.example [EMAIL_1]",
        ],
    ])("reads the address in %s", (text, expected) => {
        expect(redactText(text).text).toBe(expected);
    });

    it("reads an address in a URL when secrets are not searched", () => {
        expect(
            redactText({ text: "x://u:pw@host.com", kinds: ["email"] }).text,
        ).toBe("x://u:[EMAIL_1]");
    });

    it.each([
        ["http://acme.com,jane@acme.com", "http://acme.com,[EMAIL_1]"],
        ["http://acme.com|jane@acme.com", "http://acme.com|[EMAIL_1]"],
        ["(http://acme.com);jane@acme.com", "(http://acme.com);[EMAIL_1]"],
        ["http://a.com,bob@okaxis", "http://a.com,[UPI_ID_1]"],
        ["u=http://a.com&to=jane@acme.com", "u=http://a.com&to=[EMAIL_1]"],
        ["ftp://jane:pa,ss@acme.com", "ftp://jane:[SECRET_1]@acme.com"],
    ])("reads the address after a URL in %s", (text, expected) => {
        expect(redactText(text).text).toBe(expected);
    });

    it.each([
        ["ip:2001:db8::1", "ip:[IP_ADDRESS_1]"],
        ["addr:2001:db8::1", "addr:[IP_ADDRESS_1]"],
        ["client:fe80::1", "client:[IP_ADDRESS_1]"],
        ["Device:2001:db8::1", "Device:[IP_ADDRESS_1]"],
        ["use std::cafe", "use std::cafe"],
    ])("reads an IPv6 address after a label in %s", (text, expected) => {
        expect(redactText(text).text).toBe(expected);
    });

    it.each([
        ["François.Dupont@example.com", "[EMAIL_1]"],
        ["to josé.p@example.com.", "to [EMAIL_1]."],
        ["jose\u0301@example.com", "[EMAIL_1]"],
        ["müller@example.de", "[EMAIL_1]"],
        ["jane@bücher.example", "[EMAIL_1]"],
        ["メールはjane@example.comです", "[EMAIL_1]です"],
        ["字..jane@example.com", "字..[EMAIL_1]"],
        ["mail user@пример.рф", "mail [EMAIL_1]"],
        ["mail taro@例え.jp.", "mail [EMAIL_1]."],
        ["mail user@example.рф, ok", "mail [EMAIL_1], ok"],
        ["mail user@example.xn--p1ai", "mail [EMAIL_1]"],
        ["mail user@xn--e1afmkfd.xn--p1ai.", "mail [EMAIL_1]."],
        ["jane@bücher.example.comです", "[EMAIL_1]です"],
        ["jane@example.com。次", "[EMAIL_1]。次"],
    ])("hides the whole of an address with letters in %s", (text, expected) => {
        expect(redactText(text).text).toBe(expected);
    });

    it.each([
        "ts=1734900015838 done",
        "at 1734900015838000009 ns",
        "id 7000000000000005",
    ])("does not read the number in %s as a card", (text) => {
        expect(redactText(text).text).toBe(text);
    });

    it.each([
        ["card 2221000000000009", "card [CREDIT_CARD_1]"],
        ["card 6011111111111117", "card [CREDIT_CARD_1]"],
        ["card 1000 0000 0000 0008", "card [CREDIT_CARD_1]"],
    ])("reads the card in %s", (text, expected) => {
        expect(redactText(text).text).toBe(expected);
    });

    it.each(["print(a[::2])", "div::add", "x[1::]", "Foo::Bad"])(
        "does not read an IPv6 address in %s",
        (text) => {
            expect(redactText(text).text).toBe(text);
        },
    );

    it.each([
        ["from fe80::1", "from [IP_ADDRESS_1]"],
        ["from a:b::c", "from [IP_ADDRESS_1]"],
        ["from ::ffff:10.0.0.1", "from [IP_ADDRESS_1]"],
    ])("reads the IPv6 address %s", (text, expected) => {
        expect(redactText(text).text).toBe(expected);
    });

    it("reads an address after a URL with a port", () => {
        expect(
            redactText("http://localhost:3000,user=jane@example.com").text,
        ).toBe("http://localhost:3000,user=[EMAIL_1]");
    });

    it.each([
        ["a\\n10.0.0.1", "a\\n[IP_ADDRESS_1]"],
        ["card%204111111111111111", "card%20[CREDIT_CARD_1]"],
        ["to\\t+91 98765 43210", "to\\t[PHONE_NUMBER_1]"],
        ["mac%3D00:1B:44:11:3A:B7", "mac%3D[MAC_ADDRESS_1]"],
        ["pan\\nAAPPV8261K", "pan\\n[PAN_1]"],
    ])("finds a value right after an escape in %s", (text, expected) => {
        expect(redactText(text).text).toBe(expected);
    });

    it.each([
        ["APIKey", "[API_KEY_1]"],
        ["SSN", "[SSN_1]"],
        ["employeeId", "[EMPLOYEE_ID_1]"],
        ["Employee", "[EMPLOYEE_1]"],
    ])("names the placeholder of the kind %s", (kind, expected) => {
        const detectors = [{ kind, find: () => [{ start: 0, end: 2 }] }];
        expect(redactText({ text: "ab", detectors }).text).toBe(expected);
    });
});

describe("redactText, values that overlap", () => {
    it.each([
        ["+1 202 555 0147 4111 1111 1111 1111", []],
        ["SSN 123-45-6789 4111 1111 1111 1111", []],
        ["Order 98 4111 1111 1111 1111", ["IN"]],
        ["0147 4111 1111 1111 1111", []],
    ])("leaves no digit of a card in %s", (text, phoneCountries) => {
        const result = redactText({ text, phoneCountries });
        expect(result.text).toMatch(/^(?:SSN |Order )?(?:\[[A-Z_]+_\d\])+$/);
        expect(restoreText(result)).toBe(text);
    });
});

describe("redactText, values before and after other text", () => {
    it("keeps the host of a URL with a long password", () => {
        const url = `db://admin:${"a1".repeat(900)}@db.example.com/app`;
        expect(redactText(url).text).toBe(
            "db://admin:[SECRET_1]@db.example.com/app",
        );
    });

    it.each([
        ["jane@example.com...thanks", "[EMAIL_1]...thanks"],
        ["mail jane@example.com..Bye", "mail [EMAIL_1]..Bye"],
        [String.raw`hi\njane@example.com`, String.raw`hi\n[EMAIL_1]`],
        [
            "to%3Djane@example.com and jane@example.com",
            "to%3D[EMAIL_1] and [EMAIL_1]",
        ],
        [String.raw`hi\njane@okaxis`, String.raw`hi\n[UPI_ID_1]`],
        ["to%3Djane@okaxis", "to%3D[UPI_ID_1]"],
        ["u=jane%40example.com&x=1", "u=[EMAIL_1]&x=1"],
        ["to%3Djane%40example.com.", "to%3D[EMAIL_1]."],
        [
            "STA 00:1b:44:11:3a:b7: authenticated",
            "STA [MAC_ADDRESS_1]: authenticated",
        ],
        ["00:1b:44:11:3a:b7-connected", "[MAC_ADDRESS_1]-connected"],
        ["00:1b:44:11:3a:b7.Thanks", "[MAC_ADDRESS_1].Thanks"],
        ["00:1b:44:11:3a:b7:aa", "00:1b:44:11:3a:b7:aa"],
        ["001a.2b3c.4d5e.abcd", "001a.2b3c.4d5e.abcd"],
        ["SSN 123-45-6789-verified", "SSN [SSN_1]-verified"],
        ["card 6200 0000 0000 0000 000.", "card [CREDIT_CARD_1]."],
        ["card 4111 1111 1111 1111 123", "card [CREDIT_CARD_1] 123"],
    ])("redacts %s", (text, expected) => {
        const result = redactText(text);
        expect(result.text).toBe(expected);
        expect(restoreText(result)).toBe(text);
    });
    it.each([
        ["Reach me (+91 98765 43210).", "Reach me ([PHONE_NUMBER_1])."],
        ["Reach me (98765 43210).", "Reach me ([PHONE_NUMBER_1])."],
        ["_10.0.0.1_", "_[IP_ADDRESS_1]_"],
        ["_123-45-6789_", "_[SSN_1]_"],
        ["_00:1B:44:11:3A:B7_", "_[MAC_ADDRESS_1]_"],
    ])("finds the value in %s alone", (input, expected) => {
        const { text } = redactText({ text: input, phoneCountries: ["IN"] });

        expect(text).toBe(expected);
    });
});
