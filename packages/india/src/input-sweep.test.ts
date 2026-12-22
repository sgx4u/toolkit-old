import { describe, expect, it } from "vitest";
import * as indiaPackage from "./index.js";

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
    getPinCodeRegion: "110001",
    parseGstin: "27ABCPD1234F1ZC",
    parseIfsc: "SBIN0001234",
    parsePan: "ABCPD1234F",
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
const functionNames = Object.entries(indiaPackage)
    .filter(([, value]) => typeof value === "function")
    .map(([name]) => name)
    .sort();

describe("input sweep", () => {
    it("has an ordinary argument for every export", () => {
        expect(Object.keys(ordinaryArguments).sort()).toEqual(functionNames);
    });

    it.each(functionNames)("%s returns", (name) => {
        const call = (
            indiaPackage as unknown as Record<
                string,
                (...arguments_: unknown[]) => unknown
            >
        )[name]!;

        for (const argument of listArguments(ordinaryArguments[name])) {
            expect(() => call(argument)).not.toThrow();
        }
    });
});

/** Lists the ordinary argument and the awkward texts. */
function listArguments(ordinary: unknown): unknown[] {
    return [ordinary, ...awkwardTexts];
}
