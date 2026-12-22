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
