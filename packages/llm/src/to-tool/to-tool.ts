import { providerRules } from "../data/provider-rules.data.js";
import { toToolSchema } from "../to-tool-schema/to-tool-schema.js";
import type { ToolSchemaProviderType } from "../types/tool-schema-provider.type.js";
import type {
    ToolDefinitionByProviderType,
    ToToolArgumentsType,
    ToToolResultType,
} from "./to-tool.type.js";

/**
 * Builds the tool definition a provider takes around a converted schema.
 *
 * The schema is converted as `toToolSchema` converts it. `openai` gets a
 * Responses API function tool, `openai-chat` a Chat Completions one, with
 * the function under `function`, and `anthropic` a tool, all three strict;
 * `gemini` gets a function declaration with `parametersJsonSchema`; `mcp`
 * gets a tool with `inputSchema`. A name the provider does not accept is kept and adds a
 * warning. `tool` is `undefined` when the schema could not be read. Nothing
 * throws and no input is mutated.
 *
 * @example
 * toTool({ name: "ping", schema: { type: "object" }, provider: "mcp" })
 * // { tool: { name: "ping", inputSchema: { type: "object" } }, warnings: [] }
 * toTool({ name: "get weather", schema: { type: "object" }, provider: "mcp" }).warnings[0]?.keyword
 * // "name"
 * @see {@link toToolSchema} Converts the schema alone.
 */
export function toTool<Provider extends ToolSchemaProviderType>({
    name,
    description,
    schema,
    provider,
}: ToToolArgumentsType<Provider>): ToToolResultType<Provider> {
    const { schema: converted, warnings } = toToolSchema({ schema, provider });
    if (!providerRules[provider].toolName.test(name)) {
        warnings.push({
            path: "",
            keyword: "name",
            action: "warned",
            message: "The provider does not accept this tool name.",
        });
    }
    if (converted === undefined) return { tool: undefined, warnings };

    const tool = buildTool(provider, name, description, converted);

    return { tool: tool as ToolDefinitionByProviderType[Provider], warnings };
}

/** Places the name, description and schema where the provider reads them. */
function buildTool(
    provider: ToolSchemaProviderType,
    name: string,
    description: string | undefined,
    schema: Record<string, unknown>,
): ToolDefinitionByProviderType[ToolSchemaProviderType] {
    const named = description === undefined ? { name } : { name, description };
    if (provider === "openai") {
        return {
            type: "function",
            ...named,
            parameters: schema,
            strict: true,
        };
    }
    if (provider === "openai-chat") {
        return {
            type: "function",
            function: { ...named, parameters: schema, strict: true },
        };
    }
    if (provider === "anthropic") {
        return { ...named, input_schema: schema, strict: true };
    }
    if (provider === "gemini") {
        return { ...named, parametersJsonSchema: schema };
    }

    return { ...named, inputSchema: schema };
}
