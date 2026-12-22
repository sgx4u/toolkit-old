import { describe, expect, it } from "vitest";
import * as stringPackage from "./index.js";

/**
 * The input sweep: every export is called with one ordinary argument and
 * with the awkward values its types allow. A call may only return. Any
 * throw fails, and every argument is frozen so a mutation fails too.
 *
 * A new export needs one entry in `ordinaryArguments`; the first test fails
 * until it has one.
 */

/** One ordinary argument for each export, keyed by its name. */
const ordinaryArguments: Record<string, unknown> = {
    applySmartQuotes: "Hello",
    atString: { text: "hello", index: 1 },
    capitalize: "Hello",
    collapseWhitespace: "Hello",
    convertCase: { text: "hello world", case: "camel" },
    countBytes: "Hello",
    countLines: "Hello",
    countOccurrences: { text: "hello", search: "ell" },
    countSentences: "Hello",
    countWords: "Hello",
    decodeBase64: "Hello",
    decodeBase64Url: "Hello",
    decodeHex: "Hello",
    dedent: "Hello",
    drop: { text: "hello", count: 2 },
    dropLast: { text: "hello", count: 2 },
    encodeBase64: "Hello",
    encodeBase64Url: "Hello",
    encodeHex: "Hello",
    endsWith: { text: "hello", search: "ell" },
    ensurePrefix: { text: "hello", prefix: "he" },
    ensureSuffix: { text: "hello", suffix: "lo" },
    escapeHtml: "Hello",
    escapeHtmlEntities: "Hello",
    escapeJavaScriptString: "Hello",
    escapeRegExp: "Hello",
    escapeSqlLike: "Hello",
    extractEmails: "Hello",
    extractEmojis: "Hello",
    extractHashtags: "Hello",
    extractMentions: "Hello",
    extractNumbers: "Hello",
    extractUrls: "Hello",
    findClosestMatch: { text: "hello", candidates: ["hallo", "help"] },
    findClosestMatches: { text: "hello", candidates: ["hallo", "help"] },
    findFuzzyMatches: { query: "hl", candidates: ["hello", "help"] },
    formatCreditCardNumber: "Hello",
    formatIban: "Hello",
    formatSprintf: { template: "%s", values: ["hi"] },
    formatTextTable: { rows: [["Hello"]] },
    fromPunycode: "Hello",
    fromRomanNumeral: "Hello",
    getDamerauLevenshteinDistance: { first: "karolin", second: "kathrin" },
    getDisplayWidth: "Hello",
    getEmojiName: "😀",
    getExcerpt: "Hello",
    getHammingDistance: { first: "karolin", second: "kathrin" },
    getInitials: "Hello",
    getLevenshteinDistance: { first: "karolin", second: "kathrin" },
    getLongestCommonPrefix: ["hello", "help"],
    getLongestCommonSubsequence: { first: "karolin", second: "kathrin" },
    getLongestCommonSubstring: { first: "karolin", second: "kathrin" },
    getLongestCommonSuffix: ["hello", "help"],
    getNgrams: "Hello",
    getReadingTime: "Hello",
    getSimilarity: { first: "karolin", second: "kathrin" },
    getStringLength: "Hello",
    getTextDirection: "Hello",
    getUniqueName: { name: "Report", taken: ["Report"] },
    globToRegExp: "*.ts",
    hashString: "Hello",
    getSubstringAfter: { text: "a-b-c", separator: "-" },
    getSubstringAfterLast: { text: "a-b-c", separator: "-" },
    getSubstringBefore: { text: "a-b-c", separator: "-" },
    getSubstringBeforeLast: { text: "a-b-c", separator: "-" },
    getSubstringBetween: { text: "a-b-c", start: "-", end: "-" },
    hasEmoji: "Hello",
    hasFullWidthCharacter: "Hello",
    hasHalfWidthCharacter: "Hello",
    highlightMatches: "Hello",
    humanize: "Hello",
    includes: { text: "hello", search: "ell" },
    includesAll: { text: "hello", searches: ["ell"] },
    includesAny: { text: "hello", searches: ["ell"] },
    indent: "Hello",
    indexOfMatch: { text: "hello", search: "ell" },
    insertString: { text: "hello", index: 1, insertion: "X" },
    interpolate: { template: "Hi {name}", values: { name: "Ada" } },
    isBlank: "Hello",
    isCamelCase: "Hello",
    isCapitalized: "Hello",
    isConstantCase: "Hello",
    isEqualText: { first: "Hello", second: "Hello" },
    isKebabCase: "Hello",
    isLowerCase: "Hello",
    isPascalCase: "Hello",
    isSnakeCase: "Hello",
    isTrainCase: "Hello",
    isUpperCase: "Hello",
    lastIndexOfMatch: { text: "hello", search: "ell" },
    maskCreditCard: "Hello",
    maskEmail: "Hello",
    maskPhoneNumber: "Hello",
    maskString: "Hello",
    matchesGlob: { path: "src/a.ts", pattern: "src/*.ts" },
    normalizeLineEndings: "Hello",
    negotiateLanguage: { header: "en", supported: ["en"] },
    normalizePunctuation: "Hello",
    parseAcceptLanguage: "en",
    pad: { text: "hi", maximumLength: 4 },
    parseConventionalCommit: "feat: Hello",
    parseLinkHeader: '<https://example.com>; rel="next"',
    parseLocaleNumber: { text: "1.5", locale: "en" },
    parseSearchQuery: "Hello",
    padEnd: { text: "hi", maximumLength: 4 },
    padStart: { text: "hi", maximumLength: 4 },
    quoteShellArgument: "Hello",
    quoteString: "Hello",
    rankTexts: { texts: ["Hello"], query: "Hello" },
    redactSecrets: "Hello",
    removeDiacritics: "Hello",
    removeEmojis: "Hello",
    removePrefix: { text: "hello", prefix: "he" },
    removeSuffix: { text: "hello", suffix: "lo" },
    replaceAllOccurrences: { text: "a-a", pattern: "-", replacement: "_" },
    replaceEmojiShortcodes: "Hello",
    replaceMany: { text: "a-a", replacements: { "-": "_" } },
    replaceRange: { text: "hello", start: 1, end: 3, replacement: "X" },
    reverseString: "Hello",
    sliceString: "Hello",
    slugify: "Hello",
    slugifyTransliterated: "Hello",
    splitByLength: { text: "Hello", length: 2 },
    splitByMatches: { text: "Hello", query: "ell" },
    splitGraphemes: "Hello",
    splitLines: "Hello",
    splitOnce: { text: "a-b-c", separator: "-" },
    splitSentences: "Hello",
    splitShellArguments: "Hello",
    splitWords: "Hello",
    startsWith: { text: "hello", search: "ell" },
    stripAnsi: "Hello",
    stripBom: "Hello",
    stripIndent: "Hello",
    swapCase: "Hello",
    take: { text: "hello", count: 2 },
    takeLast: { text: "hello", count: 2 },
    toCamelCase: "Hello",
    toCapitalCase: "Hello",
    toConstantCase: "Hello",
    toDotCase: "Hello",
    toFilename: "Hello",
    toKebabCase: "Hello",
    toNoCase: "Hello",
    toPascalCase: "Hello",
    toPascalSnakeCase: "Hello",
    toPathCase: "Hello",
    toPunycode: "Hello",
    toRomanNumeral: 1,
    toSentenceCase: "Hello",
    toSnakeCase: "Hello",
    toTitleCase: "Hello",
    toTrainCase: "Hello",
    transliterate: "Hello",
    trim: "Hello",
    trimEnd: "Hello",
    trimStart: "Hello",
    truncate: { text: "hello world", maximumLength: 8, maximumBytes: 5 },
    truncateToBytes: { text: "hello world", maximumBytes: 8, maximumLength: 5 },
    truncateToDisplayWidth: { text: "hello world", maximumWidth: 6 },
    uncapitalize: "Hello",
    unescapeHtml: "Hello",
    unescapeHtmlEntities: "Hello",
    unquoteString: "Hello",
    unwrapText: "Hello",
    wrapText: { text: "hello world", maximumWidth: 8 },
};

const awkwardTexts = [
    "",
    " ",
    "\u0000",
    "\uD800",
    "\uDC00a",
    "__proto__",
    "x".repeat(10_000),
    "👨‍👩‍👧‍👦",
    "e\u0301",
    "\r\n",
];
const awkwardNumbers = [
    0,
    -1,
    1.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.MAX_SAFE_INTEGER,
];
const awkwardLocale = "en_US";

const bareStringFunctions = new Set([
    "capitalize",
    "countLines",
    "countSentences",
    "countWords",
    "escapeSqlLike",
    "escapeHtmlEntities",
    "getDisplayWidth",
    "getExcerpt",
    "getInitials",
    "getNgrams",
    "getReadingTime",
    "getStringLength",
    "highlightMatches",
    "indent",
    "maskCreditCard",
    "maskEmail",
    "maskPhoneNumber",
    "maskString",
    "quoteString",
    "reverseString",
    "sliceString",
    "slugify",
    "slugifyTransliterated",
    "normalizeLineEndings",
    "getTextDirection",
    "parseSearchQuery",
    "quoteShellArgument",
    "redactSecrets",
    "splitLines",
    "splitSentences",
    "splitShellArguments",
    "splitWords",
    "swapCase",
    "toCamelCase",
    "toCapitalCase",
    "toConstantCase",
    "toDotCase",
    "toFilename",
    "toKebabCase",
    "toNoCase",
    "toPascalCase",
    "toPascalSnakeCase",
    "toPathCase",
    "toSentenceCase",
    "toSnakeCase",
    "toTitleCase",
    "toTrainCase",
    "transliterate",
    "trim",
    "trimEnd",
    "trimStart",
    "uncapitalize",
    "unescapeHtmlEntities",
    "unquoteString",
    "fromRomanNumeral",
    "globToRegExp",
    "hashString",
]);

const functionNames = Object.entries(stringPackage)
    .filter(([, value]) => typeof value === "function")
    .map(([name]) => name)
    .sort();

describe("input sweep", () => {
    it("has an ordinary argument for every export", () => {
        expect(Object.keys(ordinaryArguments).sort()).toEqual(functionNames);
    });

    it.each(functionNames)(
        "%s returns for ordinary and awkward input",
        (name) => {
            const call = (
                stringPackage as unknown as Record<
                    string,
                    (...arguments_: unknown[]) => unknown
                >
            )[name]!;

            for (const argument of listArguments(
                name,
                ordinaryArguments[name],
            )) {
                call(argument);
            }
        },
    );
});

/** Lists the ordinary argument and its awkward forms, all deeply frozen. */
function listArguments(name: string, ordinary: unknown): unknown[] {
    const variants: unknown[] = [ordinary, ...listAwkwardValues(ordinary, "")];
    if (
        typeof ordinary === "object" &&
        ordinary !== null &&
        !Array.isArray(ordinary)
    ) {
        for (const [field, value] of Object.entries(ordinary)) {
            for (const awkward of listAwkwardValues(value, field)) {
                variants.push({ ...ordinary, [field]: awkward });
            }
        }
        variants.push({ ...ordinary, locale: awkwardLocale });
    }
    if (typeof ordinary === "string" || bareStringFunctions.has(name)) {
        variants.push(...awkwardTexts);
    }
    if (typeof ordinary === "number") {
        variants.push(...awkwardNumbers);
    }
    if (Array.isArray(ordinary)) {
        variants.push([], [""], ["\uD800"], ["x".repeat(10_000)]);
    }

    return variants.map((variant) => freezeDeep(variant));
}

/** Awkward forms of one value, chosen from the field name and the value's kind. */
function listAwkwardValues(value: unknown, field: string): unknown[] {
    if (field === "locale") return [awkwardLocale, "", "en_US"];
    if (typeof value === "string") return awkwardTexts;
    if (typeof value === "number") return awkwardNumbers;
    if (Array.isArray(value)) return [[], [""], ["\uD800"]];

    return [];
}

/** Freezes `value` and every nested object and array. */
function freezeDeep(value: unknown): unknown {
    if (value === null || typeof value !== "object") return value;
    if (Object.isFrozen(value)) return value;
    for (const nested of Object.values(value)) freezeDeep(nested);
    return Object.freeze(value);
}
