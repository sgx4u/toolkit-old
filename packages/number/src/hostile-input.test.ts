import { describe, expect, it } from "vitest";
import * as numberPackage from "./index.js";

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
    "[".repeat(hostileLength),
    "{".repeat(hostileLength),
    "![ ".repeat(Math.floor(hostileLength / 3)),
    "[a](".repeat(25_000),
    "[](".repeat(Math.floor(hostileLength / 3)),
    "1".repeat(hostileLength),
    "1,".repeat(hostileLength / 2),
    "11,".repeat(Math.floor(hostileLength / 3)),
    "$1 lakh ".repeat(hostileLength / 8),
    `1${" ".repeat(hostileLength)}a`,
];

/** The exports that read caller text; the others take only numbers. */
const textFunctions = [
    "evaluateExpression",
    "extractNumbers",
    "fromBase",
    "fromRomanNumeral",
    "getCurrencySymbol",
    "getLocaleNumberSymbols",
    "parseBytes",
    "parseCompactNumber",
    "parseCurrency",
    "parseLocaleNumber",
    "parseNumber",
    "parseNumberRanges",
    "parsePercent",
];

describe("hostile input", () => {
    it("lists only exports", () => {
        for (const name of textFunctions) {
            expect(numberPackage).toHaveProperty(name);
        }
    });

    it.each(textFunctions)(
        "%s finishes a 100,000 character hostile input",
        (name) => {
            const call = (
                numberPackage as unknown as Record<
                    string,
                    (...arguments_: unknown[]) => unknown
                >
            )[name]!;

            for (const text of hostileTexts) {
                const started = performance.now();
                expect(() => call(argumentFor(name, text))).not.toThrow();
                expect(performance.now() - started).toBeLessThan(timeLimitMs);
            }
        },
    );
});

/** Builds a typed argument that carries `text` for `name`. */
function argumentFor(name: string, text: string): unknown {
    if (name === "parseLocaleNumber") return { text, locale: "en" };
    if (name === "fromBase") return { text, base: 36 };

    return text;
}
