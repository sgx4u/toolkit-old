import { describe, expect, it } from "vitest";
import * as xmlPackage from "./index.js";
import type { XmlElementNodeType } from "./index.js";

/**
 * The input sweep: every export is called with one ordinary argument and
 * with the awkward values its types allow. A call may only return or throw a
 * `RangeError`, and every argument is frozen so a mutation fails.
 *
 * A new export needs one entry in `calls`; the first test fails until it has
 * one.
 */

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
    "<a/>",
];
const awkwardNumbers = [
    0,
    -1,
    1.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.MAX_SAFE_INTEGER,
];

function element(name: string, text: string): XmlElementNodeType {
    return Object.freeze({
        type: "element",
        name,
        attributes: Object.freeze({ [name]: text }),
        children: Object.freeze([
            Object.freeze({ type: "text", text }),
            Object.freeze({ type: "comment", text }),
        ]) as XmlElementNodeType["children"],
    });
}

const calls: Record<string, (text: string) => unknown> = {
    findXmlElements: (text) =>
        xmlPackage.findXmlElements({
            element: element("a", text),
            path: text,
        }),
    formatXml: (text) => {
        for (const argument of [
            { element: element("a", text) },
            { element: element(text, "a"), declaration: false },
            ...awkwardNumbers.map((indent) => ({
                element: element("a", text),
                indent,
            })),
        ]) {
            try {
                xmlPackage.formatXml(Object.freeze(argument));
            } catch (error) {
                expect(error).toBeInstanceOf(RangeError);
            }
        }
    },
    parseXml: (text) => xmlPackage.parseXml(text),
};

describe("input sweep", () => {
    it("covers every export", () => {
        expect(Object.keys(calls).sort()).toEqual(
            Object.keys(xmlPackage).sort(),
        );
    });

    it("returns or throws a RangeError for awkward values", () => {
        for (const call of Object.values(calls)) {
            for (const text of ["a", ...awkwardTexts]) {
                expect(() => call(text)).not.toThrow();
            }
        }
    });
});
