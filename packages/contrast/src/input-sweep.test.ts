import { describe, expect, it } from "vitest";
import * as contrastPackage from "./index.js";

/**
 * The input sweep: every export is called with one ordinary argument and with
 * the awkward values its types allow. No function of this package throws, so
 * every call must return. A thrown error fails the sweep, and so does a
 * changed input, because every argument is frozen.
 *
 * A new export needs one entry in `ordinaryArguments`; the first test fails
 * until it has one.
 */

const pair = { foreground: "#767676", background: "white" };

/** One ordinary argument for each export, keyed by its name. */
const ordinaryArguments: Record<string, unknown> = {
    blendColors: pair,
    createContrastScale: {
        color: "#336699",
        background: "white",
        ratios: [3, 4.5, 7],
    },
    findConfusableColors: {
        colors: ["#767676", "#111111", "#eeeeee"],
        threshold: 10,
        visions: ["normal", "protanopia"],
    },
    getApcaContrast: pair,
    getColorDifference: { first: "#767676", second: "white" },
    getContrastGrid: {
        foregrounds: ["#767676", "#111111"],
        backgrounds: ["white", "#eeeeee"],
        usage: "large-text",
    },
    getContrastRatio: pair,
    getGradientContrast: {
        foreground: "#767676",
        stops: ["white", "#eeeeee"],
    },
    getMostReadableColor: {
        background: "white",
        candidates: ["#111111", "#eeeeee"],
    },
    getNearestPassingColor: { ...pair, level: "AAA", usage: "large-text" },
    getRelativeLuminance: "#767676",
    getWcagContrastLevel: { ...pair, usage: "non-text" },
    meetsApcaContrast: { ...pair, usage: "large-text", threshold: 45 },
    meetsWcagContrast: { ...pair, level: "AAA", usage: "large-text" },
    formatColor: { color: "#767676", format: "oklch" },
    parseColor: "#767676",
    simulateColorBlindness: {
        color: "#767676",
        vision: "protanopia",
        severity: 0.5,
    },
};

/**
 * Colors a caller passes by mistake: text that is no color, a color cut
 * short, numbers far outside their range, a color outside sRGB, a fully
 * see-through color, and channels outside 0 to 255.
 */
const awkwardColors = [
    "",
    "   ",
    "notacolor",
    "#12",
    "rgb()",
    "rgb(1e400 0 0)",
    "hsl(1e308 1e308% 1e308%)",
    "oklab(0.5 1e308 -1e308)",
    "oklch(0.7 0.4 150)",
    "transparent",
    { red: 0, green: 0, blue: 0, alpha: 0 },
    { red: -20, green: 300, blue: 127.5 },
];

/** Exports that take a color only as text. */
const textOnlyFunctions = new Set(["parseColor"]);

/** Fields that hold a color. */
const colorFields = new Set([
    "foreground",
    "background",
    "color",
    "first",
    "second",
]);

/** Fields that hold a list of colors. */
const colorListFields = new Set([
    "candidates",
    "foregrounds",
    "backgrounds",
    "colors",
    "stops",
]);

/** Optional fields the sweep leaves out, because they have a default. */
const optionalFields = new Set([
    "level",
    "usage",
    "candidates",
    "threshold",
    "visions",
    "severity",
]);

const functionNames = Object.entries(contrastPackage)
    .filter(([, value]) => typeof value === "function")
    .map(([name]) => name)
    .sort();

describe("input sweep", () => {
    it("has an ordinary argument for every export", () => {
        expect(Object.keys(ordinaryArguments).sort()).toEqual(functionNames);
    });

    it.each(functionNames)("%s returns for every argument", (name) => {
        const call = (
            contrastPackage as unknown as Record<
                string,
                (argument: unknown) => unknown
            >
        )[name]!;

        const variants = listArguments(ordinaryArguments[name]).filter(
            (argument) =>
                !textOnlyFunctions.has(name) || typeof argument === "string",
        );
        for (const argument of variants) {
            expect(
                () => call(argument),
                `${name}(${JSON.stringify(argument)})`,
            ).not.toThrow();
        }
    });
});

/**
 * Lists the ordinary argument and its awkward forms: a color replaced by
 * every awkward color, a list of candidate colors given every awkward color,
 * and each field that is not a color left out, because it has a default. Every value is frozen, so a
 * function that changes its input throws a `TypeError` and fails the sweep.
 */
function listArguments(ordinary: unknown): unknown[] {
    const variants: unknown[] = [ordinary];
    if (typeof ordinary === "string") {
        variants.push(...awkwardColors);
    } else {
        for (const field of Object.keys(ordinary as object)) {
            if (colorListFields.has(field)) {
                for (const color of awkwardColors) {
                    variants.push({
                        ...(ordinary as object),
                        [field]: ["#111111", color],
                    });
                }
                if (field !== "candidates") continue;
            }
            if (!colorFields.has(field)) {
                if (optionalFields.has(field)) {
                    variants.push({
                        ...(ordinary as object),
                        [field]: undefined,
                    });
                }
                continue;
            }
            for (const color of awkwardColors) {
                variants.push({ ...(ordinary as object), [field]: color });
            }
        }
    }

    return variants.map((variant) => deepFreeze(variant));
}

/** Freezes a value and the color objects it holds. */
function deepFreeze(value: unknown): unknown {
    if (typeof value === "object" && value !== null) {
        Object.values(value).forEach(deepFreeze);
        Object.freeze(value);
    }

    return value;
}
