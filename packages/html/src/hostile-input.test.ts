import { describe, expect, it } from "vitest";
import * as htmlPackage from "./index.js";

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
    "<".repeat(hostileLength),
    "<div>".repeat(hostileLength / 5),
    "<b></i>".repeat(Math.floor(hostileLength / 7)),
    "<a ".repeat(Math.floor(hostileLength / 3)),
    `<a ${"x ".repeat(hostileLength / 2)}>`,
    `<a x="${"<".repeat(hostileLength)}`,
    "<!--".repeat(hostileLength / 4),
    "<!-->".repeat(hostileLength / 5),
    "</".repeat(hostileLength / 2),
    "<textarea></textarea>".repeat(5000),
    "&a".repeat(hostileLength / 2),
    `${"<ul><li>".repeat(300)}${"<li>a".repeat(15_000)}`,
    `${"<p> <br> ".repeat(10_000)}`,
];

const functionNames = Object.entries(htmlPackage)
    .filter(([, value]) => typeof value === "function")
    .map(([name]) => name)
    .sort();

describe("hostile input", () => {
    it.each(functionNames)(
        "%s finishes a 100,000 character hostile input",
        (name) => {
            const call = (
                htmlPackage as unknown as Record<
                    string,
                    (...arguments_: unknown[]) => unknown
                >
            )[name]!;

            for (const text of hostileTexts) {
                const started = performance.now();
                expect(() => call(text)).not.toThrow();
                expect(performance.now() - started).toBeLessThan(timeLimitMs);
            }
        },
    );
});
