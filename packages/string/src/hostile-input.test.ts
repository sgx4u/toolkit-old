import { describe, expect, it } from "vitest";
import * as stringPackage from "./index.js";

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
];

const functionNames = Object.entries(stringPackage)
    .filter(([, value]) => typeof value === "function")
    .map(([name]) => name)
    .sort();

describe("hostile input", () => {
    it.each(functionNames)(
        "%s finishes a 100,000 character hostile input",
        (name) => {
            const call = (
                stringPackage as unknown as Record<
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
    if (name === "getOrdinal" || name === "spellNumber") return 1;
    if (name === "toRomanNumeral") return 1;
    if (name === "formatTextTable" || name === "formatMarkdownTable") {
        return { rows: [[text]] };
    }
    if (
        name === "getLongestCommonPrefix" ||
        name === "getLongestCommonSuffix"
    ) {
        return [text, text];
    }
    if (name === "convertCase") return { text, case: "camel" };
    if (name === "formatCount") return { text, count: 2 };
    if (name === "formatSprintf") return { template: text, values: ["x"] };
    if (name === "interpolate") return { template: text, values: {} };
    if (name === "wrapText") return { text, maximumWidth: 8 };
    if (name === "truncate") return { text, maximumLength: 8 };
    if (name === "truncateToBytes") return { text, maximumBytes: 8 };
    if (name === "truncateToDisplayWidth") return { text, maximumWidth: 8 };
    if (name === "pad" || name === "padStart" || name === "padEnd") {
        return { text, maximumLength: 8 };
    }
    if (
        name === "take" ||
        name === "takeLast" ||
        name === "drop" ||
        name === "dropLast" ||
        name === "pluralize"
    ) {
        return { text, count: 2 };
    }
    if (name === "atString") return { text, index: 1 };
    if (name === "insertString") return { text, index: 1, insertion: "x" };
    if (name === "replaceRange") {
        return { text, start: 1, end: 2, replacement: "x" };
    }
    if (name === "sliceString") return { text, start: 1, end: 8 };
    if (name === "getNgrams") return { text, size: 2 };
    if (name === "splitByLength") return { text, length: 8 };
    if (name === "isEqualText") return { first: text, second: text };
    if (
        name === "includes" ||
        name === "startsWith" ||
        name === "endsWith" ||
        name === "indexOfMatch" ||
        name === "lastIndexOfMatch" ||
        name === "countOccurrences"
    ) {
        return { text, search: "a" };
    }
    if (name === "includesAll" || name === "includesAny") {
        return { text, searches: ["a"] };
    }
    if (name === "highlightMatches") return { text, query: "a" };
    if (name === "splitByMatches") return { text, query: "a" };
    if (name === "rankTexts") return { texts: [text], query: "a" };
    if (name === "formatCsv") return { rows: [[text]] };
    if (name === "formatUnifiedDiff")
        return { first: text, second: `${text}b` };
    if (name === "matchesGlob") return { path: text, pattern: "*" };
    if (name === "applyUnifiedDiff") {
        return {
            text,
            patch: "--- first\n+++ second\n@@ -1 +1 @@\n-a\n+b\n",
        };
    }
    if (name === "formatDotenv") return { KEY: text };
    if (name === "formatLogfmt") return { KEY: text };
    if (name === "negotiateLanguage") {
        return { header: text, supported: ["en"] };
    }
    if (name === "parseLocaleNumber") return { text, locale: "en" };
    if (name === "replaceAllOccurrences") {
        return { text, pattern: "a", replacement: "b" };
    }
    if (name === "findClosestMatch" || name === "findClosestMatches") {
        return { text, candidates: ["aa", "bb"] };
    }
    if (name === "findFuzzyMatches") {
        return { query: "a", candidates: [text] };
    }
    if (name === "diffText") return { first: text, second: text };
    if (name === "replaceMany") {
        return { text, replacements: { a: "b" } };
    }
    if (name === "getUniqueName") return { name: text, taken: [text] };
    if (
        name === "parseCsv" ||
        name === "parseDotenv" ||
        name === "parseUnifiedDiff"
    ) {
        return text;
    }
    if (name === "getSubstringBetween") {
        return { text, start: "a", end: "b" };
    }
    if (
        name === "getSubstringAfter" ||
        name === "getSubstringAfterLast" ||
        name === "getSubstringBefore" ||
        name === "getSubstringBeforeLast" ||
        name === "splitOnce"
    ) {
        return { text, separator: "a" };
    }
    if (name === "ensurePrefix" || name === "removePrefix") {
        return { text, prefix: "a" };
    }
    if (name === "ensureSuffix" || name === "removeSuffix") {
        return { text, suffix: "a" };
    }
    if (
        name === "getLevenshteinDistance" ||
        name === "getDamerauLevenshteinDistance" ||
        name === "getHammingDistance" ||
        name === "getLongestCommonSubsequence" ||
        name === "getLongestCommonSubstring" ||
        name === "getSimilarity" ||
        name === "soundsAlike"
    ) {
        return { first: text, second: text };
    }

    return text;
}
