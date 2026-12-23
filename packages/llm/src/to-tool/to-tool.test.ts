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

    it.each(["openai", "anthropic"] as const)(
        "copies the schema unchanged for %s without strict",
        (provider) => {
            const free = {
                properties: { a: { type: "string", minLength: 1 } },
            };
            const result = toTool({
                name: "a",
                schema: free,
                provider,
                strict: false,
            });
            const sent = { ...free, type: "object" };
            expect(result.tool).toMatchObject(
                provider === "openai"
                    ? { parameters: sent, strict: false }
                    : { input_schema: sent, strict: false },
            );
            expect(result.warnings).toEqual([]);
        },
    );

    it("keeps a root that is not an object", () => {
        const { tool } = toTool({
            name: "a",
            schema: { type: "string" },
            provider: "mcp",
        });
        expect(tool?.inputSchema).toEqual({ type: "string" });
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

describe("toTool with a schema that says nothing", () => {
    it.each(["openai", "openai-chat", "anthropic"] as const)(
        "gives %s a closed object and no root warning",
        (provider) => {
            const { tool, warnings } = toTool({
                name: "ping",
                schema: {},
                provider,
            });
            expect(JSON.stringify(tool)).toContain(
                '"additionalProperties":false',
            );
            expect(warnings.every(({ path }) => path !== "")).toBe(true);
        },
    );
});

describe("toTool with a union at the root", () => {
    it("does not warn about a type the root keeps", () => {
        const { tool, warnings } = toTool({
            name: "a",
            schema: {
                type: "object",
                anyOf: [{ type: "object", properties: { r: {} } }],
            },
            provider: "anthropic",
        });
        expect(tool?.input_schema.type).toBe("object");
        expect(warnings.map(({ path }) => path)).not.toContain("/type");
        expect(warnings.map(({ path }) => path)).toContain("");
    });
});
