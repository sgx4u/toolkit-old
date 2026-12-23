import type { LlmProviderType } from "../types/llm-provider.type.js";
import type {
    LlmFinishReasonType,
    LlmResponseType,
    LlmToolCallType,
    LlmUsageType,
    ReadLlmResponseArgumentsType,
} from "./read-llm-response.type.js";

type NodeType = Record<string, unknown>;

type PartsType = {
    texts: string[];
    reasonings: string[];
    toolCalls: LlmToolCallType[];
    finishReason: LlmFinishReasonType;
    usage: LlmUsageType | undefined;
    turn: unknown;
};

const readers: Readonly<
    Record<LlmProviderType, (response: NodeType) => PartsType | undefined>
> = {
    openai: readResponses,
    "openai-chat": readChatCompletion,
    anthropic: readMessage,
    gemini: readGenerateContent,
};

/** The reasons of Anthropic, Chat Completions and Gemini in one set. */
const finishReasons: Readonly<Record<string, LlmFinishReasonType>> = {
    end_turn: "stop",
    stop_sequence: "stop",
    stop: "stop",
    STOP: "stop",
    tool_use: "toolCalls",
    tool_calls: "toolCalls",
    function_call: "toolCalls",
    max_tokens: "length",
    model_context_window_exceeded: "length",
    length: "length",
    server_timeout: "length",
    MAX_TOKENS: "length",
    max_output_tokens: "length",
    refusal: "contentFilter",
    content_filter: "contentFilter",
    SAFETY: "contentFilter",
    RECITATION: "contentFilter",
    BLOCKLIST: "contentFilter",
    PROHIBITED_CONTENT: "contentFilter",
    SPII: "contentFilter",
    IMAGE_SAFETY: "contentFilter",
    IMAGE_PROHIBITED_CONTENT: "contentFilter",
    IMAGE_RECITATION: "contentFilter",
    pause_turn: "paused",
    schema_enforcement_failed: "error",
    MALFORMED_FUNCTION_CALL: "error",
    MALFORMED_RESPONSE: "error",
    UNEXPECTED_TOOL_CALL: "error",
    TOO_MANY_TOOL_CALLS: "error",
    MISSING_THOUGHT_SIGNATURE: "error",
};

/** Responses API items the app always answers. */
const appCallTypes = new Set([
    "computer_call",
    "local_shell_call",
    "shell_call",
    "apply_patch_call",
    "mcp_approval_request",
]);

/** Responses API items the app answers when their `execution` is `client`. */
const clientCallTypes = new Set([
    "tool_search_call",
    "video_metadata_call",
    "video_read_call",
]);

/** Fields of a Responses API item that are not about what to do. */
const itemKeys = new Set([
    "id",
    "call_id",
    "type",
    "status",
    "created_by",
    "caller",
]);

/**
 * Reads the text, reasoning, tool calls, finish reason and token usage out of
 * a reply of OpenAI, Anthropic or Gemini.
 *
 * The reply is a whole one, not a stream chunk. Only the first choice or
 * candidate is read. Tools the provider runs itself, such as web search, and
 * images and audio are left out.
 *
 * `turn` is what the next request of a conversation takes, as the reply holds
 * it: send back `{ role: "assistant", content: turn }` to Anthropic,
 * `{ role: "model", parts: turn }` to Gemini, the items of `turn` as `input`
 * of the Responses API, or `turn` as a message of Chat Completions.
 *
 * When the finish reason is `"length"`, a tool call may be cut off and should
 * not be run. A last call with no arguments at all is then not valid.
 *
 * The computer, shell, apply patch, tool search and video items of the
 * Responses API that your app runs, and an MCP approval request, are tool
 * calls too. Their `name` is the item type, such as `"apply_patch_call"`, and
 * `arguments` holds the other fields, such as `operation`. The `id` is the
 * `call_id` to answer with, or the approval request id. A shell call in a
 * hosted container is left out. Empty arguments text is read as `{}`, and a
 * `content` list of an OpenAI-compatible server is read as its parts.
 *
 * A reply that calls a tool and ended normally
 * has `"toolCalls"` as its finish reason. A refusal is `"contentFilter"`,
 * with the refusal message in `text`; a prompt Gemini blocked is
 * `"contentFilter"` with no text. For `openai-chat`, the reasoning is the
 * `reasoning_content` or `reasoning` field that servers such as DeepSeek and
 * Groq add.
 *
 * The result is `undefined` for a value that is not a reply of the named
 * API, such as an error body. Nothing throws and no input is mutated.
 *
 * @example
 * readLlmResponse({
 *     provider: "anthropic",
 *     response: {
 *         type: "message",
 *         content: [{ type: "tool_use", id: "t1", name: "get_weather", input: { city: "Pune" } }],
 *         stop_reason: "tool_use",
 *         usage: { input_tokens: 20, cache_read_input_tokens: 100, output_tokens: 9 },
 *     },
 * })
 * // {
 * //     text: "",
 * //     reasoning: "",
 * //     toolCalls: [{ id: "t1", name: "get_weather", arguments: { city: "Pune" }, isValidArguments: true }],
 * //     finishReason: "toolCalls",
 * //     usage: { inputTokens: 120, cachedInputTokens: 100, cacheWriteTokens: 0, outputTokens: 9, reasoningTokens: 0 },
 * //     turn: [{ type: "tool_use", id: "t1", name: "get_weather", input: { city: "Pune" } }],
 * // }
 * readLlmResponse({ response: { error: {} }, provider: "openai" }) // undefined
 * @see {@link restoreToolArguments} Undoes the nulls a strict OpenAI tool gives.
 * @see {@link parseLlmError} Reads an error reply.
 * @see {@link collectLlmStream} Gives the same shape for a streamed reply.
 * @see {@link readLlmStream} Reads a streamed reply part by part.
 */
export function readLlmResponse({
    response,
    provider,
}: ReadLlmResponseArgumentsType): LlmResponseType | undefined {
    if (!isNode(response)) return undefined;
    const parts = readers[provider](response);
    if (parts === undefined) return undefined;

    const { texts, reasonings, toolCalls, finishReason, usage } = parts;

    return {
        text: texts.join(""),
        reasoning: reasonings.filter(Boolean).join("\n\n"),
        toolCalls,
        finishReason:
            finishReason === "stop" && toolCalls.length > 0
                ? "toolCalls"
                : finishReason,
        usage,
        turn: parts.turn,
    };
}

/** Reads a `response` object of the OpenAI Responses API. */
function readResponses(response: NodeType): PartsType | undefined {
    const { output, status, incomplete_details: incomplete } = response;
    if (!Array.isArray(output)) return undefined;

    const parts = createParts(
        readUsage(response["usage"], (usage) => {
            const input = toNode(usage["input_tokens_details"]);
            return {
                inputTokens: toCount(usage["input_tokens"]),
                cachedInputTokens: toCount(input["cached_tokens"]),
                cacheWriteTokens: toCount(input["cache_write_tokens"]),
                outputTokens: toCount(usage["output_tokens"]),
                reasoningTokens: toCount(
                    toNode(usage["output_tokens_details"])["reasoning_tokens"],
                ),
            };
        }),
    );
    parts.turn = output;
    let isRefused = false;
    for (const item of toNodes(output)) {
        if (item["type"] === "function_call") {
            parts.toolCalls.push(
                readJsonCall(item["call_id"], item["name"], item["arguments"]),
            );
        } else if (item["type"] === "custom_tool_call") {
            parts.toolCalls.push(
                createCall(item["call_id"], item["name"], item["input"]),
            );
        } else if (isAppCall(item)) {
            parts.toolCalls.push(readItemCall(item));
        } else if (item["type"] === "reasoning") {
            for (const part of toNodes(item["summary"])) {
                parts.reasonings.push(toText(part["text"]));
            }
            for (const part of toNodes(item["content"])) {
                parts.reasonings.push(toText(part["text"]));
            }
        } else if (item["type"] === "message") {
            for (const part of toNodes(item["content"])) {
                isRefused ||= part["type"] === "refusal";
                parts.texts.push(toText(part["text"] ?? part["refusal"]));
            }
        }
    }
    if (status === "completed") {
        parts.finishReason = isRefused ? "contentFilter" : "stop";
    } else if (status === "incomplete") {
        parts.finishReason = readFinishReason(toNode(incomplete)["reason"]);
    } else if (status === "failed") {
        parts.finishReason = "error";
    }
    const last = toNodes(output).at(-1);
    markCutOff(
        parts,
        last?.["type"] === "function_call" && last["arguments"] === "",
    );

    return parts;
}

/** Whether a Responses API item waits for the app to answer it. */
function isAppCall(item: NodeType): boolean {
    const type = toText(item["type"]);
    if (clientCallTypes.has(type)) return item["execution"] === "client";

    // A shell call in a hosted container is run by OpenAI.
    return (
        appCallTypes.has(type) &&
        toNode(item["environment"])["type"] !== "container_reference"
    );
}

/** The tool call of an item that has no function name of its own. */
function readItemCall(item: NodeType): LlmToolCallType {
    const fields = Object.fromEntries(
        Object.entries(item).filter(([key]) => !itemKeys.has(key)),
    );

    // An approval request has no `call_id`: it is answered by its `id`.
    return createCall(item["call_id"] ?? item["id"], item["type"], fields);
}

/** Reads a `chat.completion` object. */
function readChatCompletion(response: NodeType): PartsType | undefined {
    const choice = toNodes(response["choices"])[0];
    const message = choice?.["message"];
    if (choice === undefined || !isNode(message)) return undefined;
    const content = message["content"] ?? "";
    if (typeof content !== "string" && !Array.isArray(content)) {
        return undefined;
    }

    const parts = createParts(
        readUsage(response["usage"], (usage) => {
            const input = toNode(usage["prompt_tokens_details"]);
            return {
                inputTokens: toCount(usage["prompt_tokens"]),
                cachedInputTokens: toCount(input["cached_tokens"]),
                cacheWriteTokens: toCount(input["cache_write_tokens"]),
                outputTokens: toCount(usage["completion_tokens"]),
                reasoningTokens: toCount(
                    toNode(usage["completion_tokens_details"])[
                        "reasoning_tokens"
                    ],
                ),
            };
        }),
    );
    parts.turn = message;
    const refusal = toText(message["refusal"]);
    readContent(content, parts);
    parts.texts.push(refusal);
    parts.reasonings.push(
        toText(message["reasoning_content"] ?? message["reasoning"]),
    );
    for (const call of toNodes(message["tool_calls"])) {
        if (call["type"] === "custom") {
            const custom = toNode(call["custom"]);
            parts.toolCalls.push(
                createCall(call["id"], custom["name"], custom["input"]),
            );
        } else {
            const called = toNode(call["function"]);
            parts.toolCalls.push(
                readJsonCall(call["id"], called["name"], called["arguments"]),
            );
        }
    }
    const legacy = message["function_call"];
    if (isNode(legacy)) {
        parts.toolCalls.push(
            readJsonCall(undefined, legacy["name"], legacy["arguments"]),
        );
    }
    const reason = readFinishReason(choice["finish_reason"]);
    parts.finishReason =
        refusal && reason === "stop" ? "contentFilter" : reason;
    const last = toNodes(message["tool_calls"]).at(-1) ?? { function: legacy };
    markCutOff(parts, toNode(last["function"])["arguments"] === "");

    return parts;
}

/** Reads the `content` of a chat message: its text, or its list of parts. */
function readContent(content: unknown, parts: PartsType): void {
    if (typeof content === "string") parts.texts.push(content);
    for (const part of toNodes(content)) {
        if (part["type"] === "thinking") {
            for (const thought of toNodes(part["thinking"])) {
                parts.reasonings.push(toText(thought["text"]));
            }
        } else {
            parts.texts.push(toText(part["text"]));
        }
    }
}

/** Reads a `message` object of the Anthropic Messages API. */
function readMessage(response: NodeType): PartsType | undefined {
    const { type, content } = response;
    if (type !== "message" || !Array.isArray(content)) return undefined;

    const parts = createParts(
        readUsage(response["usage"], (usage) => {
            // Anthropic counts cached tokens apart from `input_tokens`.
            const cached = toCount(usage["cache_read_input_tokens"]);
            const written = toCount(usage["cache_creation_input_tokens"]);
            return {
                inputTokens: toCount(usage["input_tokens"]) + cached + written,
                cachedInputTokens: cached,
                cacheWriteTokens: written,
                outputTokens: toCount(usage["output_tokens"]),
                reasoningTokens: toCount(
                    toNode(usage["output_tokens_details"])["thinking_tokens"],
                ),
            };
        }),
    );
    parts.turn = content;
    for (const block of toNodes(content)) {
        if (block["type"] === "text") {
            parts.texts.push(toText(block["text"]));
        } else if (block["type"] === "thinking") {
            parts.reasonings.push(toText(block["thinking"]));
        } else if (block["type"] === "tool_use") {
            parts.toolCalls.push(
                createCall(block["id"], block["name"], block["input"]),
            );
        }
    }
    parts.finishReason = readFinishReason(response["stop_reason"]);
    const last = toNodes(content).at(-1);
    markCutOff(
        parts,
        last?.["type"] === "tool_use" &&
            Object.keys(toNode(last["input"])).length === 0,
    );

    return parts;
}

/** Reads a `GenerateContentResponse` of Gemini. */
function readGenerateContent(response: NodeType): PartsType | undefined {
    const { candidates, promptFeedback } = response;
    const isBlocked = isNode(promptFeedback) && "blockReason" in promptFeedback;
    const candidate = toNodes(candidates)[0];
    if (candidate === undefined && !isBlocked) return undefined;

    const parts = createParts(
        readUsage(response["usageMetadata"], (usage) => {
            // Thought and tool-use prompt tokens are counted apart.
            const thoughts = toCount(usage["thoughtsTokenCount"]);
            return {
                inputTokens:
                    toCount(usage["promptTokenCount"]) +
                    toCount(usage["toolUsePromptTokenCount"]),
                cachedInputTokens: toCount(usage["cachedContentTokenCount"]),
                cacheWriteTokens: 0,
                outputTokens: toCount(usage["candidatesTokenCount"]) + thoughts,
                reasoningTokens: thoughts,
            };
        }),
    );
    if (candidate === undefined) {
        parts.finishReason = "contentFilter";
        return parts;
    }
    const turn = toNode(candidate["content"])["parts"];
    parts.turn = turn;
    for (const part of toNodes(turn)) {
        const call = part["functionCall"];
        if (isNode(call)) {
            parts.toolCalls.push(
                createCall(call["id"], call["name"], call["args"] ?? {}),
            );
        } else {
            const texts = part["thought"] ? parts.reasonings : parts.texts;
            texts.push(toText(part["text"]));
        }
    }
    parts.finishReason = readFinishReason(candidate["finishReason"]);

    return parts;
}

/** The parts of a reply before anything is read into them. */
function createParts(usage: LlmUsageType | undefined): PartsType {
    return {
        texts: [],
        reasonings: [],
        toolCalls: [],
        finishReason: "other",
        usage,
        turn: undefined,
    };
}

/**
 * Marks the last call as not valid when the token limit cut the reply off
 * before any of its arguments were sent.
 */
function markCutOff(parts: PartsType, hasNoArguments: boolean): void {
    const call = parts.toolCalls.at(-1);
    if (parts.finishReason !== "length" || !hasNoArguments || !call) return;
    parts.toolCalls[parts.toolCalls.length - 1] = {
        ...call,
        isValidArguments: false,
    };
}

/** Counts the usage object of a reply, when it has one. */
function readUsage(
    usage: unknown,
    count: (usage: NodeType) => LlmUsageType,
): LlmUsageType | undefined {
    return isNode(usage) ? count(usage) : undefined;
}

/** A tool call whose arguments arrive as JSON text. */
function readJsonCall(
    id: unknown,
    name: unknown,
    sent: unknown,
): LlmToolCallType {
    // Some servers send the arguments as an object, not as its JSON text.
    const text =
        typeof sent === "object" && sent !== null ? JSON.stringify(sent) : sent;
    const call = createCall(id, name, text);
    // Some servers send no text for a tool without arguments.
    if (text === "") return { ...call, arguments: {} };
    try {
        return { ...call, arguments: JSON.parse(toText(text)) as unknown };
    } catch {
        return { ...call, isValidArguments: false };
    }
}

/** A tool call whose arguments are used as they are. */
function createCall(
    id: unknown,
    name: unknown,
    value: unknown,
): LlmToolCallType {
    return {
        id: typeof id === "string" ? id : undefined,
        name: toText(name),
        arguments: value,
        isValidArguments: true,
    };
}

/** The shared name of a provider's finish reason. */
function readFinishReason(reason: unknown): LlmFinishReasonType {
    return typeof reason === "string" && Object.hasOwn(finishReasons, reason)
        ? finishReasons[reason]!
        : "other";
}

/** The objects of a list, or none when it is not a list. */
function toNodes(value: unknown): NodeType[] {
    return Array.isArray(value) ? value.filter(isNode) : [];
}

/** The object, or an empty one. */
function toNode(value: unknown): NodeType {
    return isNode(value) ? value : {};
}

/** The text, or `""`. */
function toText(value: unknown): string {
    return typeof value === "string" ? value : "";
}

/** The count, or 0: Gemini and others leave a zero count out. */
function toCount(value: unknown): number {
    return typeof value === "number" ? value : 0;
}

/** Whether `value` is an object and not an array. */
function isNode(value: unknown): value is NodeType {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
