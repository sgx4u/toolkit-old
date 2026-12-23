import { describe, expect, it } from "vitest";
import * as diffPackage from "./index.js";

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
    applyUnifiedDiff: {
        text: "hello\n",
        patch: "--- first\n+++ second\n@@ -1 +1 @@\n-hello\n+hallo\n",
        maxOffset: 1,
    },
    diffText: { first: "hello", second: "hallo", unit: "word" },
    formatUnifiedDiff: { first: "hello", second: "hallo", contextLines: 1 },
    getDiffRows: { first: "hello", second: "hallo", contextLines: 1 },
    parseUnifiedDiff: "--- first\n+++ second\n@@ -1 +1 @@\n-hello\n+hallo\n",
    revertUnifiedDiff: {
        text: "hallo\n",
        patch: "@@ -1 +1 @@\n-hello\n+hallo\n",
        maxOffset: 1,
    },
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

const bareStringFunctions = new Set(["parseUnifiedDiff"]);

const functionNames = Object.entries(diffPackage)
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
                diffPackage as unknown as Record<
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

    it("leaves a parsed file passed as the patch unchanged", () => {
        const [file] = diffPackage.parseUnifiedDiff(
            "--- first\n+++ second\n@@ -1 +1 @@\n-hello\n+hallo\n",
        );
        const patch = freezeDeep(file) as NonNullable<typeof file>;

        expect(
            diffPackage.applyUnifiedDiff({ text: "hello\n", patch }),
        ).toEqual({ applied: true, text: "hallo\n" });
        expect(
            diffPackage.revertUnifiedDiff({ text: "hallo\n", patch }),
        ).toEqual({ applied: true, text: "hello\n" });
    });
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
    if (field === "unit") return ["word", "line", "grapheme"];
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
