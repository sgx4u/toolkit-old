import { describe, expect, it } from "vitest";
import * as llmPackage from "./index.js";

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
    getGeminiRetryDelay: {
        error: {
            details: [
                {
                    "@type": "type.googleapis.com/google.rpc.RetryInfo",
                    retryDelay: "14s",
                },
            ],
        },
    },
    parseLlmError: '{"error":{"message":"no","type":"server_error"}}',
    readLlmResponse: {
        response: {
            choices: [{ finish_reason: "stop", message: { content: "Hi" } }],
        },
        provider: "openai-chat",
    },
    restoreToolArguments: {
        schema: { type: "object", properties: { city: { type: "string" } } },
        arguments: { city: null },
    },
    toTool: {
        name: "getWeather",
        schema: { type: "object", properties: { city: { type: "string" } } },
        provider: "openai",
    },
    toToolSchema: {
        schema: { type: "object", properties: { city: { type: "string" } } },
        provider: "anthropic",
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
const awkwardLocale = "en_US";

/** Awkward forms of the fields that carry data from outside. */
const awkwardData: Record<string, unknown[]> = {
    response: [
        undefined,
        null,
        4,
        "x",
        [],
        {},
        { choices: [null] },
        { choices: [{ message: { content: [null, 4], tool_calls: {} } }] },
        { output: [null, { type: "shell_call", environment: 4 }] },
        { type: "message", content: [null, { type: "tool_use" }] },
        { candidates: [{ content: { parts: [null, { functionCall: 4 }] } }] },
    ],
    arguments: [undefined, null, 4, "x", [], [null], { city: [{}] }],
    schema: [
        {},
        { $ref: "#" },
        { $ref: "#/__proto__" },
        { $ref: "#missing", $anchor: 4 },
        { allOf: [null, true, false] },
        { allOf: [{ $ref: "#" }, { type: 4 }] },
        { type: "object", properties: null, required: "a" },
        { anyOf: [null], items: 4, enum: "a" },
    ],
};

const bareStringFunctions = new Set<string>();

const functionNames = Object.entries(llmPackage)
    .filter(([, value]) => typeof value === "function")
    .map(([name]) => name)
    .sort();

describe("input sweep", () => {
    it("has an ordinary argument for every export", () => {
        expect(Object.keys(ordinaryArguments).sort()).toEqual(functionNames);
    });

    it.each(functionNames)("%s returns", (name) => {
        const call = (
            llmPackage as unknown as Record<
                string,
                (...arguments_: unknown[]) => unknown
            >
        )[name]!;

        for (const argument of listArguments(name, ordinaryArguments[name])) {
            expect(() => call(argument)).not.toThrow();
        }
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
    if (field === "provider") return [];
    if (Object.hasOwn(awkwardData, field)) return awkwardData[field]!;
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
