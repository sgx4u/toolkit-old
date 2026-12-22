import { describe, expect, it } from "vitest";
import * as asyncPackage from "./index.js";

/**
 * The input sweep: every export is called with one ordinary argument and
 * with the awkward numbers its types allow. The work given to it succeeds,
 * so a call may only return or resolve. Every argument is frozen, so a
 * mutation fails too.
 *
 * A new export needs one entry in `ordinaryArguments`; the first test fails
 * until it has one.
 */

/** One ordinary argument for each export, keyed by its name. */
const ordinaryArguments: Record<string, object> = {
    createLimiter: { concurrency: 1, limit: 5, interval: 1 },
    getBackoffDelay: {
        attempt: 1,
        baseDelay: 1,
        maximumDelay: 5,
        factor: 2,
    },
    retry: {
        run: async () => 1,
        maximumAttempts: 2,
        baseDelay: 1,
        maximumDelay: 5,
    },
    withTimeout: { run: async () => 1, timeout: 100 },
};

const awkwardNumbers = [
    0,
    -1,
    1.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.MAX_SAFE_INTEGER,
];

const functionNames = Object.entries(asyncPackage)
    .filter(([, value]) => typeof value === "function")
    .map(([name]) => name)
    .sort();

describe("input sweep", () => {
    it("has an ordinary argument for every export", () => {
        expect(Object.keys(ordinaryArguments).sort()).toEqual(functionNames);
    });

    it.each(functionNames)(
        "%s returns for ordinary and awkward input",
        async (name) => {
            const call = (
                asyncPackage as unknown as Record<
                    string,
                    (argument: unknown) => unknown
                >
            )[name]!;

            for (const argument of listArguments(ordinaryArguments[name]!)) {
                const result = await call(argument);
                if (name === "createLimiter") {
                    const limiter = result as (task: object) => unknown;
                    await limiter({ run: async () => 1 });
                }
            }
        },
    );
});

/** Lists the ordinary argument and its awkward forms, all frozen. */
function listArguments(ordinary: object): object[] {
    const variants = [ordinary];
    for (const [field, value] of Object.entries(ordinary)) {
        if (typeof value !== "number") continue;
        for (const awkward of awkwardNumbers) {
            variants.push({ ...ordinary, [field]: awkward });
        }
    }

    return variants.map((variant) => Object.freeze(variant));
}
