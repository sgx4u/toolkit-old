import { describe, expect, it } from "vitest";
import * as validatePackage from "./index.js";

/**
 * The most one call may take. A call whose time grows with the square of the
 * length takes far longer than this at 100,000 characters, so the limit tells that apart from a
 * linear call on a slow machine that also measures coverage.
 */
const timeLimitMs = 2000;
const hostileLength = 100_000;

const hostileTexts = [
    "a".repeat(hostileLength),
    `${"a.".repeat(12_500)}${" ".repeat(12_500)}${"<".repeat(12_500)}${"@".repeat(12_500)}${"(".repeat(12_500)}${")".repeat(12_500)}`,
];

const skip = new Set([
    "listPostalCodeCountries",
    "listVatCountries",
    "listPhoneNumberCountries",
    "listTaxIdCountries",
    "listNationalIdCountries",
    "listPassportNumberCountries",
    "listLicensePlateCountries",
    "listBankCodeCountries",
]);

const functionNames = Object.entries(validatePackage)
    .filter(([, value]) => typeof value === "function")
    .map(([name]) => name)
    .filter((name) => !skip.has(name))
    .sort();

describe("hostile input", () => {
    it.each(functionNames)(
        "%s finishes a 100,000 character hostile input",
        (name) => {
            const call = (
                validatePackage as unknown as Record<
                    string,
                    (...arguments_: unknown[]) => unknown
                >
            )[name]!;

            for (const text of hostileTexts) {
                const started = performance.now();
                call(argumentFor(name, text));
                expect(performance.now() - started).toBeLessThan(timeLimitMs);
            }
        },
    );
});

/** Builds a typed argument that carries `text` for `name`. */
function argumentFor(name: string, text: string): unknown {
    if (name === "isHash") return { text, algorithm: "md5" };
    if (name === "isIpInRange") return { text, range: "10.0.0.0/8" };
    if (name === "isPostalCode") return { text, country: "US" };
    if (name === "isPhoneNumber") return { text, country: "US" };
    if (name === "formatPhoneNumber") {
        return { text, country: "US", format: "e164" };
    }
    if (name === "isSafeRedirectUrl") {
        return { text, origin: "https://example.com" };
    }
    if (name === "isTaxId") return { text, country: "IN" };
    if (name === "isNationalId") return { text, country: "IN" };
    if (name === "isPassportNumber") return { text, country: "IN" };
    if (name === "isLicensePlate") return { text, country: "IN" };
    if (name === "isBankCode") return { text, country: "US" };

    return text;
}
