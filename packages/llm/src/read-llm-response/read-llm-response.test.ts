import { describe, expect, it } from "vitest";
import { readLlmResponse } from "./read-llm-response.js";
import type { LlmProviderType } from "../types/llm-provider.type.js";

const read = (provider: LlmProviderType, response: unknown) =>
    readLlmResponse({ response, provider });
const weather = {
    name: "get_weather",
    arguments: { city: "Pune" },
    isValidArguments: true,
};

describe("readLlmResponse", () => {
    it.each([
        ["computer_call", { actions: [] }],
        ["local_shell_call", { action: { type: "exec" } }],
        ["shell_call", { action: {}, environment: { type: "local" } }],
        ["apply_patch_call", { operation: { type: "delete_file" } }],
        ["tool_search_call", { execution: "client", arguments: {} }],
        ["video_read_call", { execution: "client", video_id: "v" }],
        ["video_metadata_call", { execution: "client" }],
    ])("lists a %s the app runs", (type, fields) => {
        const item = { type, id: "i1", call_id: "c1", status: "completed" };
        const reply = read("openai", {
            status: "completed",
            output: [{ ...item, ...fields }],
        });
        expect(reply?.toolCalls).toEqual([
            {
                id: "c1",
                name: type,
                arguments: fields,
                isValidArguments: true,
            },
        ]);
        expect(reply?.finishReason).toBe("toolCalls");
    });

    it("lists an MCP approval request under its own id", () => {
        const fields = { server_label: "s", name: "n", arguments: "{}" };
        const output = [{ type: "mcp_approval_request", id: "a1", ...fields }];
        expect(read("openai", { output })?.toolCalls).toMatchObject([
            { id: "a1", name: "mcp_approval_request", arguments: fields },
        ]);
    });

    it.each([
        { type: "shell_call", environment: { type: "container_reference" } },
        { type: "tool_search_call", execution: "server" },
    ])("leaves out a $type that OpenAI runs", (item) => {
        expect(read("openai", { output: [item] })?.toolCalls).toEqual([]);
    });

    it("reads a list of content parts and empty arguments", () => {
        const content = [
            { type: "thinking", thinking: [{ type: "text", text: "Hm." }] },
            { type: "text", text: "Hi" },
        ];
        const call = { id: "c", function: { name: "n", arguments: "" } };
        const reply = read("openai-chat", {
            choices: [{ message: { content, tool_calls: [call] } }],
        });
        expect(reply).toMatchObject({
            text: "Hi",
            reasoning: "Hm.",
            toolCalls: [{ arguments: {}, isValidArguments: true }],
        });
    });

    it("reads a Responses API reply", () => {
        const response = {
            object: "response",
            status: "completed",
            output: [
                {
                    type: "reasoning",
                    summary: [{ type: "summary_text", text: "Think." }],
                    content: [{ type: "reasoning_text", text: "More." }],
                },
                { type: "web_search_call" },
                {
                    type: "message",
                    content: [{ type: "output_text", text: "Looking." }],
                },
                {
                    type: "function_call",
                    call_id: "c1",
                    name: "get_weather",
                    arguments: '{"city":"Pune"}',
                },
                {
                    type: "custom_tool_call",
                    call_id: "c2",
                    name: "sh",
                    input: "ls",
                },
            ],
            usage: {
                input_tokens: 100,
                input_tokens_details: {
                    cached_tokens: 60,
                    cache_write_tokens: 10,
                },
                output_tokens: 30,
                output_tokens_details: { reasoning_tokens: 12 },
            },
        };
        expect(read("openai", response)).toEqual({
            turn: response.output,
            text: "Looking.",
            reasoning: "Think.\n\nMore.",
            toolCalls: [
                { id: "c1", ...weather },
                {
                    id: "c2",
                    name: "sh",
                    arguments: "ls",
                    isValidArguments: true,
                },
            ],
            finishReason: "toolCalls",
            usage: {
                inputTokens: 100,
                cachedInputTokens: 60,
                cacheWriteTokens: 10,
                outputTokens: 30,
                reasoningTokens: 12,
            },
        });
    });

    it.each([
        ["incomplete", { reason: "max_output_tokens" }, "length"],
        ["incomplete", { reason: "content_filter" }, "contentFilter"],
        ["incomplete", { reason: "steered" }, "other"],
        ["failed", null, "error"],
        ["queued", null, "other"],
    ])("reads a %s response %j as %s", (status, details, expected) => {
        const response = { status, incomplete_details: details, output: [] };
        expect(read("openai", response)?.finishReason).toBe(expected);
    });

    it("reads a Responses API refusal", () => {
        const response = {
            status: "completed",
            output: [
                {
                    type: "message",
                    content: [{ type: "refusal", refusal: "No." }],
                },
            ],
        };
        expect(read("openai", response)).toMatchObject({
            text: "No.",
            finishReason: "contentFilter",
            usage: undefined,
        });
    });

    it.each<[LlmProviderType, object]>([
        [
            "openai-chat",
            {
                choices: [
                    {
                        message: {
                            tool_calls: [
                                {
                                    id: "c",
                                    function: {
                                        name: "f",
                                        arguments: { city: "Pune" },
                                    },
                                },
                            ],
                        },
                    },
                ],
            },
        ],
        [
            "openai",
            {
                output: [
                    {
                        type: "function_call",
                        call_id: "c",
                        name: "f",
                        arguments: { city: "Pune" },
                    },
                ],
            },
        ],
    ])("keeps %s arguments sent as an object", (provider, response) => {
        expect(read(provider, response)?.toolCalls).toEqual([
            {
                id: "c",
                name: "f",
                arguments: { city: "Pune" },
                isValidArguments: true,
            },
        ]);
    });

    it("reads a chat completion", () => {
        const response = {
            choices: [
                {
                    finish_reason: "tool_calls",
                    message: {
                        content: null,
                        reasoning_content: "Think.",
                        tool_calls: [
                            {
                                id: "c1",
                                type: "function",
                                function: {
                                    name: "get_weather",
                                    arguments: '{"city":"Pune"}',
                                },
                            },
                            {
                                id: "c2",
                                type: "function",
                                function: { name: "a", arguments: '{"city":' },
                            },
                            {
                                id: "c3",
                                type: "custom",
                                custom: { name: "sh", input: "ls" },
                            },
                        ],
                    },
                },
            ],
            usage: {
                prompt_tokens: 10,
                prompt_tokens_details: { cached_tokens: 4 },
                completion_tokens: 5,
            },
        };
        expect(read("openai-chat", response)).toEqual({
            turn: response.choices[0]!.message,
            text: "",
            reasoning: "Think.",
            toolCalls: [
                { id: "c1", ...weather },
                {
                    id: "c2",
                    name: "a",
                    arguments: '{"city":',
                    isValidArguments: false,
                },
                {
                    id: "c3",
                    name: "sh",
                    arguments: "ls",
                    isValidArguments: true,
                },
            ],
            finishReason: "toolCalls",
            usage: {
                inputTokens: 10,
                cachedInputTokens: 4,
                cacheWriteTokens: 0,
                outputTokens: 5,
                reasoningTokens: 0,
            },
        });
    });

    it.each([
        [{ content: "Hi", reasoning: "r" }, "stop", "stop"],
        [{ content: "Hi" }, "length", "length"],
        [{ content: null, refusal: "No." }, "stop", "contentFilter"],
        [
            { function_call: { name: "a", arguments: "{}" } },
            "function_call",
            "toolCalls",
        ],
        [{ content: "Hi" }, "odd", "other"],
    ])("reads the chat message %j", (message, reason, expected) => {
        const response = { choices: [{ finish_reason: reason, message }] };
        expect(read("openai-chat", response)?.finishReason).toBe(expected);
    });

    it("reads an Anthropic message", () => {
        const response = {
            type: "message",
            content: [
                { type: "thinking", thinking: "Think." },
                { type: "redacted_thinking", data: "x" },
                { type: "text", text: "It is " },
                { type: "text", text: "sunny." },
            ],
            stop_reason: "end_turn",
            usage: {
                input_tokens: 20,
                cache_read_input_tokens: 100,
                cache_creation_input_tokens: 5,
                output_tokens: 9,
                output_tokens_details: { thinking_tokens: 3 },
            },
        };
        expect(read("anthropic", response)).toEqual({
            turn: response.content,
            text: "It is sunny.",
            reasoning: "Think.",
            toolCalls: [],
            finishReason: "stop",
            usage: {
                inputTokens: 125,
                cachedInputTokens: 100,
                cacheWriteTokens: 5,
                outputTokens: 9,
                reasoningTokens: 3,
            },
        });
    });

    it.each([
        ["pause_turn", "paused"],
        ["refusal", "contentFilter"],
        ["model_context_window_exceeded", "length"],
        ["server_timeout", "length"],
        ["schema_enforcement_failed", "error"],
        [null, "other"],
    ])("reads the stop reason %s as %s", (reason, expected) => {
        const response = { type: "message", content: [], stop_reason: reason };
        expect(read("anthropic", response)?.finishReason).toBe(expected);
    });

    it("reads a Gemini reply", () => {
        const response = {
            candidates: [
                {
                    finishReason: "STOP",
                    content: {
                        parts: [
                            { thought: true, text: "Think." },
                            { text: "Looking." },
                            {
                                functionCall: {
                                    name: "get_weather",
                                    args: { city: "Pune" },
                                },
                            },
                            { functionCall: { id: "f2", name: "ping" } },
                        ],
                    },
                },
            ],
            usageMetadata: {
                promptTokenCount: 50,
                toolUsePromptTokenCount: 2,
                cachedContentTokenCount: 40,
                candidatesTokenCount: 8,
                thoughtsTokenCount: 6,
            },
        };
        expect(read("gemini", response)).toEqual({
            turn: response.candidates[0]!.content.parts,
            text: "Looking.",
            reasoning: "Think.",
            toolCalls: [
                { id: undefined, ...weather },
                {
                    id: "f2",
                    name: "ping",
                    arguments: {},
                    isValidArguments: true,
                },
            ],
            finishReason: "toolCalls",
            usage: {
                inputTokens: 52,
                cachedInputTokens: 40,
                cacheWriteTokens: 0,
                outputTokens: 14,
                reasoningTokens: 6,
            },
        });
    });

    it("reads a blocked Gemini prompt and a candidate without content", () => {
        const blocked = { promptFeedback: { blockReason: "SAFETY" } };
        const stopped = { candidates: [{ finishReason: "MAX_TOKENS" }] };
        expect(read("gemini", blocked)?.finishReason).toBe("contentFilter");
        expect(read("gemini", stopped)?.finishReason).toBe("length");
    });

    it.each([
        ["openai", { error: {} }],
        ["openai", null],
        ["openai-chat", { choices: [] }],
        ["openai-chat", { choices: [{ delta: {} }] }],
        ["openai-chat", { choices: [{ message: { content: 4 } }] }],
        ["anthropic", { type: "error", error: {} }],
        ["anthropic", { type: "message" }],
        ["gemini", { usageMetadata: {} }],
        ["gemini", "text"],
    ] as const)("gives undefined for a %s reply of %j", (provider, value) => {
        expect(read(provider, value)).toBeUndefined();
    });

    it.each<[LlmProviderType, object]>([
        [
            "anthropic",
            {
                type: "message",
                content: [{ type: "tool_use", name: "rm", input: {} }],
                stop_reason: "max_tokens",
            },
        ],
        [
            "openai",
            {
                status: "incomplete",
                incomplete_details: { reason: "max_output_tokens" },
                output: [{ type: "function_call", name: "rm", arguments: "" }],
            },
        ],
        [
            "openai-chat",
            {
                choices: [
                    {
                        finish_reason: "length",
                        message: {
                            tool_calls: [
                                { function: { name: "rm", arguments: "" } },
                            ],
                        },
                    },
                ],
            },
        ],
    ])("marks a %s call cut off before its arguments", (provider, response) => {
        expect(read(provider, response)?.toolCalls).toMatchObject([
            { arguments: {}, isValidArguments: false },
        ]);
    });

    it("gives the turn of each provider as the reply holds it", () => {
        const content = [{ type: "thinking", thinking: "", signature: "s" }];
        const output = [{ type: "reasoning", encrypted_content: "e" }];
        const message = { content: "Hi", reasoning_content: "r" };
        const parts = [{ text: "Hi", thoughtSignature: "s" }];
        expect(read("anthropic", { type: "message", content })?.turn).toBe(
            content,
        );
        expect(read("openai", { output })?.turn).toBe(output);
        expect(read("openai-chat", { choices: [{ message }] })?.turn).toBe(
            message,
        );
        const candidates = [{ content: { parts } }];
        expect(read("gemini", { candidates })?.turn).toBe(parts);
    });
});
