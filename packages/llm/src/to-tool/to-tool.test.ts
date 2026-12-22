import { describe, expect, it } from "vitest";
import { toTool } from "./to-tool.js";

const schema = Object.freeze({ type: "object" });
const closed = { type: "object", additionalProperties: false };
const strict = { ...closed, properties: {}, required: [] };

describe("toTool", () => {
    it.each([
        [
            "openai",
            { type: "function", name: "a", parameters: strict, strict: true },
        ],
        [
            "openai-chat",
            {
                type: "function",
                function: { name: "a", parameters: strict, strict: true },
            },
        ],
        ["anthropic", { name: "a", input_schema: closed, strict: true }],
        ["gemini", { name: "a", parametersJsonSchema: schema }],
        ["mcp", { name: "a", inputSchema: schema }],
    ] as const)("builds the %s tool", (provider, expected) => {
        expect(toTool({ name: "a", schema, provider }).tool).toEqual(expected);
    });

    it("adds the description", () => {
        const { tool } = toTool({
            name: "a",
            description: "Does a.",
            schema,
            provider: "mcp",
        });
        expect(tool?.description).toBe("Does a.");
    });

    it.each([
        ["openai", "a".repeat(65)],
        ["openai-chat", "a.b"],
        ["anthropic", "a.b"],
        ["gemini", "1a"],
        ["mcp", "a b"],
    ] as const)("warns about a name %s rejects", (provider, name) => {
        const result = toTool({ name, schema, provider });
        expect(result.warnings.at(-1)?.keyword).toBe("name");
        expect(result.tool).toBeDefined();
    });

    it.each([
        ["openai", "a".repeat(64)],
        ["anthropic", "a-b_1"],
        ["gemini", "_a.b:c-d"],
        ["mcp", "a.b-c"],
    ] as const)("accepts a name %s takes", (provider, name) => {
        const { warnings } = toTool({ name, schema, provider });
        expect(warnings.map((warning) => warning.keyword)).not.toContain(
            "name",
        );
    });

    it("gives no tool when the schema cannot be read", () => {
        const result = toTool({
            name: "a",
            schema: { "~standard": {} },
            provider: "openai",
        });
        expect(result.tool).toBeUndefined();
        expect(result.warnings).toHaveLength(1);
    });
});
