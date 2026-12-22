import { describe, expect, it } from "vitest";
import * as indiaPackage from "./index.js";

/**
 * The most one call may take. A call whose time grows with the square of the
 * length takes far longer than this at 100,000 characters.
 */
const timeLimitMs = 2000;
const hostileLength = 100_000;

const hostileTexts = [
    "a".repeat(hostileLength),
    "1".repeat(hostileLength),
    " ".repeat(hostileLength),
    `${"a ".repeat(hostileLength / 2)}1`,
];

const functionNames = Object.entries(indiaPackage)
    .filter(([, value]) => typeof value === "function")
    .map(([name]) => name)
    .sort();

describe("hostile input", () => {
    it.each(functionNames)(
        "%s finishes a 100,000 character hostile input",
        (name) => {
            const call = indiaPackage[name as keyof typeof indiaPackage];

            for (const text of hostileTexts) {
                const started = performance.now();
                expect(call(text)).toBeUndefined();
                expect(performance.now() - started).toBeLessThan(timeLimitMs);
            }
        },
    );
});
