import { describe, expect, it } from "vitest";
import * as emailPackage from "./index.js";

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
    "\n".repeat(hostileLength),
    "\n ".repeat(hostileLength / 2),
    "a,".repeat(hostileLength / 2),
    '"\\'.repeat(hostileLength / 2),
    "<a".repeat(hostileLength / 2),
    "On 1 wrote\n".repeat(10_000),
    "From: a\n".repeat(12_500),
    `Op 1 ${"schreef ".repeat(12_500)}`,
    `${"-".repeat(hostileLength)}x`,
    `[${":".repeat(hostileLength)}`,
    "a:".repeat(hostileLength / 2),
    `x${"\n ".repeat(hostileLength / 2)}`,
    `${'a\\"'.repeat(33_000)}"b`,
    `Sent from my iPhone${" 1".repeat(hostileLength / 2)} x`,
    "--\n".repeat(hostileLength / 3),
    "--\n\n\n\n\n\n".repeat(hostileLength / 8),
    `${" ".repeat(hostileLength / 2)}\n>q\n${"\n".repeat(hostileLength / 2)}`,
];

const functionNames = Object.entries(emailPackage)
    .filter(([, value]) => typeof value === "function")
    .map(([name]) => name)
    .sort();

describe("hostile input", () => {
    it.each(functionNames)(
        "%s finishes a 100,000 character hostile input",
        (name) => {
            const call = (
                emailPackage as unknown as Record<
                    string,
                    (...arguments_: unknown[]) => unknown
                >
            )[name]!;

            for (const text of hostileTexts) {
                const started = performance.now();
                const argument =
                    name === "formatEmailAddress"
                        ? { name: text, address: "a@b.co" }
                        : text;
                expect(() => call(argument)).not.toThrow();
                expect(performance.now() - started).toBeLessThan(timeLimitMs);
            }
        },
    );
});
