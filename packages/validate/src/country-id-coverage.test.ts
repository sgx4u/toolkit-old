import { describe, expect, it } from "vitest";
import { isNationalId } from "./is-national-id/is-national-id.js";
import { isTaxId } from "./is-tax-id/is-tax-id.js";
import { listNationalIdCountries } from "./list-national-id-countries/list-national-id-countries.js";
import { listTaxIdCountries } from "./list-tax-id-countries/list-tax-id-countries.js";
import { matchesIdRules } from "./utils/id-rule.util.js";

const probes = [
    "",
    "A",
    "0",
    "1",
    "ABC",
    "00000000",
    "999999999999",
    "A".repeat(20),
    "0".repeat(20),
    "Z9Z9Z9Z9Z9",
    "CHE123456789",
    "BE0403019261",
    "ATU13585627",
    "FR40303265045",
    "DE136695976",
    "NL004495445B01",
    "GB980780684",
    "SE123456789701",
    "PT501964843",
];

describe("country id rules and awkward text", () => {
    it("answers awkward text for every country without throwing", () => {
        for (const country of listTaxIdCountries()) {
            for (const text of probes) {
                expect(typeof isTaxId({ text, country })).toBe("boolean");
            }
        }
        for (const country of listNationalIdCountries()) {
            for (const text of probes) {
                expect(typeof isNationalId({ text, country })).toBe("boolean");
            }
        }
    });

    it("runs every check-digit step kind", () => {
        expect(
            matchesIdRules(
                [
                    {
                        id: "luhn-alpha",
                        separators: "",
                        pattern: /^[0-9A-Z]+$/,
                        steps: [
                            {
                                kind: "luhn",
                                alphabet:
                                    "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ",
                            },
                        ],
                    },
                ],
                "000000000ZZ4",
            ),
        ).toBe(true);
        expect(
            matchesIdRules(
                [
                    {
                        id: "verhoeff",
                        separators: "",
                        pattern: /^\d+$/,
                        steps: [{ kind: "verhoeff" }],
                    },
                ],
                "234123412346",
            ),
        ).toBe(true);
        expect(
            matchesIdRules(
                [
                    {
                        id: "mod97",
                        separators: "",
                        pattern: /^\d+$/,
                        steps: [{ kind: "mod97", expect: 0 }],
                    },
                ],
                "001512572000078",
            ),
        ).toBe(true);
        expect(
            matchesIdRules(
                [
                    {
                        id: "date",
                        separators: "",
                        pattern: /^\d+$/,
                        steps: [
                            {
                                kind: "birth-date",
                                start: 0,
                                format: "yyyymmdd",
                            },
                            {
                                kind: "birth-date",
                                start: 0,
                                format: "ddmmyyy",
                            },
                        ],
                    },
                ],
                "19750330",
            ),
        ).toBe(false);
        expect(
            matchesIdRules(
                [
                    {
                        id: "weighted-map",
                        separators: "",
                        pattern: /^\d+$/,
                        steps: [
                            {
                                kind: "weighted",
                                weights: [1, 2, 3],
                                modulus: 11,
                                from: 0,
                                to: 3,
                                skip: 1,
                                reverse: true,
                                sumByDigit: true,
                                alphabet: "0123456789",
                                checkIndex: 3,
                                complement: true,
                                map: "01234567890",
                            },
                        ],
                    },
                ],
                "1234",
            ),
        ).toBe(false);
        expect(
            matchesIdRules(
                [
                    {
                        id: "bad-alpha",
                        separators: "",
                        pattern: /^.*$/,
                        steps: [
                            {
                                kind: "luhn",
                                alphabet:
                                    "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ",
                            },
                        ],
                    },
                ],
                "!!!!",
            ),
        ).toBe(false);
    });
});
