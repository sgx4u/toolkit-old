import { describe, expect, it } from "vitest";
import * as idPackage from "./index.js";

/**
 * The most one call may take. A call whose time grows with the square of the
 * length takes far longer than this at 100,000 characters, so the limit tells
 * that apart from a fast call on a slow machine that also measures coverage.
 */
const timeLimitMs = 2000;
const hostileLength = 100_000;

const hostileTexts = [
    "a".repeat(hostileLength),
    "0".repeat(hostileLength),
    "_".repeat(hostileLength),
    "a_".repeat(hostileLength / 2),
    "-".repeat(hostileLength),
    "👨".repeat(hostileLength / 2),
];

/** Every function that reads text from outside, with a call on that text. */
const readers: Record<string, (text: string) => unknown> = {
    decodeBase62: (text) => idPackage.decodeBase62(text),
    decodeNumericId: (text) => idPackage.decodeNumericId({ text }),
    expandUuid: idPackage.expandUuid,
    getObjectIdTimestamp: idPackage.getObjectIdTimestamp,
    getUlidTimestamp: idPackage.getUlidTimestamp,
    getUuidTimestamp: idPackage.getUuidTimestamp,
    parsePrefixedId: idPackage.parsePrefixedId,
    parseReadableCode: idPackage.parseReadableCode,
    parseSnowflake: (text) => idPackage.parseSnowflake({ id: text, epoch: 0 }),
    shortenUuid: idPackage.shortenUuid,
};

describe("hostile input", () => {
    it.each(Object.keys(readers))(
        "%s finishes a 100,000 character hostile input",
        (name) => {
            for (const text of hostileTexts) {
                const started = performance.now();
                expect(() => readers[name]!(text)).not.toThrow();
                expect(performance.now() - started).toBeLessThan(timeLimitMs);
            }
        },
    );
});
