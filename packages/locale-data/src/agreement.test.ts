// eslint-disable-next-line no-restricted-imports -- the test reads files
import { readFileSync } from "node:fs";
import { listPhoneNumberCountries } from "@sgx4u/phone-toolkit";
import {
    isCountryCode,
    isCurrencyCode,
    listPostalCodeCountries,
} from "@sgx4u/validate-toolkit";
import { describe, expect, it } from "vitest";
import { COUNTRIES, getCountry, getCurrency } from "./index.js";

const letters = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
const pairs = letters.flatMap((first) => letters.map((last) => first + last));
const triples = pairs.flatMap((pair) => letters.map((last) => pair + last));

describe("agreement with the validate and phone packages", () => {
    it("holds the countries isCountryCode accepts, and Kosovo", () => {
        const accepted = pairs.filter((code) => isCountryCode(code));
        expect(COUNTRIES.map((country) => country.alpha2)).toEqual(
            [...accepted, "XK"].sort(),
        );
        for (const country of COUNTRIES) {
            expect(
                isCountryCode({ text: country.alpha3, format: "alpha-3" }),
            ).toBe(country.alpha2 !== "XK");
        }
    });

    it("holds the currencies isCurrencyCode accepts, and SVC", () => {
        const ours = triples.filter((code) => getCurrency(code) !== undefined);
        const theirs = triples.filter((code) => isCurrencyCode(code));
        // isCurrencyCode may or may not accept SVC.
        expect(ours).toEqual([...new Set([...theirs, "SVC"])].sort());
    });

    it("knows every postal code country", () => {
        for (const code of listPostalCodeCountries()) {
            expect(getCountry(code)?.alpha2).toBe(code);
        }
    });

    it("has a calling code where the phone package has a numbering plan", () => {
        const withPlan = new Set(listPhoneNumberCountries());
        for (const country of COUNTRIES) {
            expect([country.alpha2, country.callingCode !== undefined]).toEqual(
                [country.alpha2, withPlan.has(country.alpha2)],
            );
        }
    });

    it("has the calling codes of the phone package", () => {
        const source = readFileSync(
            new URL(
                "../../phone/src/data/phone-number.data.ts",
                import.meta.url,
            ),
            "utf8",
        );
        const table = /phoneCallingCodes[^=]*= (\{[\s\S]*?\n\});/.exec(
            source,
        )?.[1];
        expect(table).toBeDefined();
        for (const country of COUNTRIES) {
            const { alpha2, callingCode } = country;
            if (callingCode === undefined) continue;
            expect(table).toMatch(
                new RegExp(`"${callingCode}": \\[[^\\]]*"${alpha2}"`),
            );
        }
    });
});
