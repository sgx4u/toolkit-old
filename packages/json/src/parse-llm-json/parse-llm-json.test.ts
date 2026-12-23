import { describe, expect, it } from "vitest";
import { parseLlmJson } from "./parse-llm-json.js";

describe("parseLlmJson", () => {
    const schema = {
        "~standard": {
            version: 1 as const,
            vendor: "test",
            validate: (value: unknown) =>
                typeof (value as { amount?: unknown }).amount === "number"
                    ? { value: value as { amount: number } }
                    : {
                          issues: [
                              { message: "Required", path: ["amount"] },
                              { message: "Bad", path: [{ key: "x" }] },
                              { message: "Wrong" },
                          ],
                      },
        },
    };

    it("reads a reply", async () => {
        expect(await parseLlmJson('Here: {"amount": 2}')).toEqual({
            success: true,
            value: { amount: 2 },
            complete: true,
        });
        expect(await parseLlmJson("Sorry")).toEqual({
            success: false,
            reason: "No JSON value could be read from the text.",
        });
    });

    it("checks the value with a schema", async () => {
        expect(
            await parseLlmJson({ text: "{amount: 2}", validate: schema }),
        ).toEqual({ success: true, value: { amount: 2 }, complete: true });
        expect(await parseLlmJson({ text: "{}", validate: schema })).toEqual({
            success: false,
            reason: "amount: Required; x: Bad; Wrong",
        });
    });

    it("resolves when the schema throws", async () => {
        const result = await parseLlmJson({
            text: "{}",
            validate: {
                "~standard": {
                    version: 1,
                    vendor: "test",
                    validate: () => {
                        throw new Error("boom");
                    },
                },
            },
        });

        expect(result.success).toBe(false);
    });
});

describe("parseLlmJson with a cut-off number or a quote in prose", () => {
    it.each([
        ['{"amount": 12', {}],
        ["[1, 23", [1]],
        ['Here: {"a": [1, 2', { a: [1] }],
        ['{"a": 12 ', { a: 12 }],
        ['{"a": 12\n', { a: 12 }],
        ['Here: {"a": 12\n', { a: 12 }],
        ["```json\n[1, 2\n```", [1, 2]],
        ["12", 12],
        ['{"a": true', { a: true }],
        ['Music from the [’90s] is back. {"a": 1}', { a: 1 }],
        ['The set {\'a, b} is small. {"a": 1}', { a: 1 }],
        ['Note: ["a" is required]. {"a": 1}', { a: 1 }],
    ])("reads %j", async (text, value) => {
        await expect(parseLlmJson(text)).resolves.toMatchObject({ value });
    });
});
