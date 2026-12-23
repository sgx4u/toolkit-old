import { describe, expect, it } from "vitest";
import { readLlmResponse } from "../read-llm-response/read-llm-response.js";
import type { LlmProviderType } from "../types/llm-provider.type.js";
import type { LlmResponseType } from "../read-llm-response/read-llm-response.type.js";
import { collectLlmStream } from "./collect-llm-stream.js";

type PairType = [LlmProviderType, (string | object)[], object];

/** The same reply of each provider, streamed and plain. */
const pairs: PairType[] = [
    [
        "openai-chat",
        [
            { choices: [{ delta: { role: "assistant", content: "" } }] },
            { choices: [{ delta: { reasoning_content: "Hmm." } }] },
            { choices: [{ delta: { content: "Namaste 🙏 " } }] },
            { choices: [{ delta: { content: "पुणे" } }] },
            {
                choices: [
                    {
                        delta: {
                            tool_calls: [
                                {
                                    index: 0,
                                    id: "a",
                                    type: "function",
                                    function: {
                                        name: "get_weather",
                                        arguments: "",
                                    },
                                },
                            ],
                        },
                    },
                ],
            },
            {
                choices: [
                    {
                        delta: {
                            tool_calls: [
                                {
                                    index: 0,
                                    function: { arguments: '{"city":"पुणे"}' },
                                },
                                {
                                    index: 1,
                                    id: "b",
                                    function: {
                                        name: "get_time",
                                        arguments: "",
                                    },
                                },
                            ],
                        },
                    },
                ],
            },
            { choices: [{ delta: {}, finish_reason: "tool_calls" }] },
            {
                choices: [],
                usage: {
                    prompt_tokens: 20,
                    completion_tokens: 9,
                    prompt_tokens_details: { cached_tokens: 8 },
                    completion_tokens_details: { reasoning_tokens: 3 },
                },
            },
            "[DONE]",
        ],
        {
            choices: [
                {
                    finish_reason: "tool_calls",
                    message: {
                        role: "assistant",
                        content: "Namaste 🙏 पुणे",
                        reasoning_content: "Hmm.",
                        tool_calls: [
                            {
                                id: "a",
                                type: "function",
                                function: {
                                    name: "get_weather",
                                    arguments: '{"city":"पुणे"}',
                                },
                            },
                            {
                                id: "b",
                                type: "function",
                                function: { name: "get_time", arguments: "" },
                            },
                        ],
                    },
                },
            ],
            usage: {
                prompt_tokens: 20,
                completion_tokens: 9,
                prompt_tokens_details: { cached_tokens: 8 },
                completion_tokens_details: { reasoning_tokens: 3 },
            },
        },
    ],
    [
        "openai",
        [
            { type: "response.created", response: { status: "in_progress" } },
            {
                type: "response.reasoning_summary_text.delta",
                output_index: 0,
                summary_index: 0,
                delta: "Look.",
            },
            {
                type: "response.reasoning_summary_text.delta",
                output_index: 0,
                summary_index: 1,
                delta: "Call.",
            },
            {
                type: "response.output_text.delta",
                output_index: 1,
                delta: "पुणे ",
            },
            {
                type: "response.output_text.delta",
                output_index: 1,
                delta: "🙏",
            },
            {
                type: "response.output_item.added",
                output_index: 2,
                item: {
                    type: "function_call",
                    call_id: "a",
                    name: "get_weather",
                    arguments: "",
                },
            },
            {
                type: "response.function_call_arguments.delta",
                output_index: 2,
                delta: '{"city":"Pune"}',
            },
            {
                type: "response.output_item.done",
                output_index: 2,
                item: {
                    type: "function_call",
                    call_id: "a",
                    name: "get_weather",
                    arguments: '{"city":"Pune"}',
                },
            },
            {
                type: "response.completed",
                response: {
                    status: "completed",
                    output: [{ type: "message", content: [{ text: "पुणे 🙏" }] }],
                    usage: {
                        input_tokens: 20,
                        output_tokens: 9,
                        input_tokens_details: { cached_tokens: 8 },
                        output_tokens_details: { reasoning_tokens: 3 },
                    },
                },
            },
        ],
        {
            status: "completed",
            output: [
                {
                    type: "reasoning",
                    summary: [{ text: "Look." }, { text: "Call." }],
                },
                { type: "message", content: [{ text: "पुणे 🙏" }] },
                {
                    type: "function_call",
                    call_id: "a",
                    name: "get_weather",
                    arguments: '{"city":"Pune"}',
                },
            ],
            usage: {
                input_tokens: 20,
                output_tokens: 9,
                input_tokens_details: { cached_tokens: 8 },
                output_tokens_details: { reasoning_tokens: 3 },
            },
        },
    ],
    [
        "anthropic",
        [
            {
                type: "message_start",
                message: {
                    usage: {
                        input_tokens: 12,
                        cache_read_input_tokens: 100,
                        cache_creation_input_tokens: 4,
                        output_tokens: 1,
                    },
                },
            },
            {
                type: "content_block_start",
                index: 0,
                content_block: { type: "thinking", thinking: "" },
            },
            {
                type: "content_block_delta",
                index: 0,
                delta: { type: "thinking_delta", thinking: "Hmm." },
            },
            {
                type: "content_block_delta",
                index: 0,
                delta: { type: "signature_delta", signature: "s" },
            },
            { type: "content_block_stop", index: 0 },
            { type: "ping" },
            {
                type: "content_block_start",
                index: 1,
                content_block: { type: "text", text: "" },
            },
            {
                type: "content_block_delta",
                index: 1,
                delta: { type: "text_delta", text: "पुणे 🙏" },
            },
            { type: "content_block_stop", index: 1 },
            {
                type: "content_block_start",
                index: 2,
                content_block: {
                    type: "server_tool_use",
                    id: "s",
                    name: "web_search",
                    input: {},
                },
            },
            {
                type: "content_block_delta",
                index: 2,
                delta: { type: "input_json_delta", partial_json: "{}" },
            },
            { type: "content_block_stop", index: 2 },
            {
                type: "content_block_start",
                index: 3,
                content_block: {
                    type: "tool_use",
                    id: "a",
                    name: "get_weather",
                    input: {},
                },
            },
            {
                type: "content_block_delta",
                index: 3,
                delta: { type: "input_json_delta", partial_json: "" },
            },
            {
                type: "content_block_delta",
                index: 3,
                delta: {
                    type: "input_json_delta",
                    partial_json: '{"city":"Pune"}',
                },
            },
            { type: "content_block_stop", index: 3 },
            {
                type: "content_block_start",
                index: 4,
                content_block: {
                    type: "tool_use",
                    id: "b",
                    name: "get_time",
                    input: {},
                },
            },
            { type: "content_block_stop", index: 4 },
            {
                type: "message_delta",
                delta: { stop_reason: "tool_use" },
                usage: {
                    input_tokens: null,
                    output_tokens: 9,
                    output_tokens_details: { thinking_tokens: 3 },
                },
            },
            { type: "message_stop" },
        ],
        {
            type: "message",
            content: [
                { type: "thinking", thinking: "Hmm.", signature: "s" },
                { type: "text", text: "पुणे 🙏" },
                {
                    type: "server_tool_use",
                    id: "s",
                    name: "web_search",
                    input: {},
                },
                {
                    type: "tool_use",
                    id: "a",
                    name: "get_weather",
                    input: { city: "Pune" },
                },
                { type: "tool_use", id: "b", name: "get_time", input: {} },
            ],
            stop_reason: "tool_use",
            usage: {
                input_tokens: 12,
                cache_read_input_tokens: 100,
                cache_creation_input_tokens: 4,
                output_tokens: 9,
                output_tokens_details: { thinking_tokens: 3 },
            },
        },
    ],
    [
        "gemini",
        [
            gemini([{ text: "Look ", thought: true }]),
            gemini([{ text: "up.", thought: true }]),
            gemini([{ text: "पुणे " }]),
            gemini([{ text: "Again.", thought: true }]),
            gemini([{ text: "🙏" }]),
            {
                candidates: [
                    {
                        content: {
                            parts: [
                                {
                                    functionCall: {
                                        name: "get_weather",
                                        args: { city: "Pune" },
                                    },
                                    thoughtSignature: "s",
                                },
                            ],
                        },
                    },
                ],
            },
            {
                candidates: [
                    {
                        content: {
                            parts: [{ text: "", thoughtSignature: "t" }],
                        },
                        finishReason: "STOP",
                    },
                ],
                usageMetadata: {
                    promptTokenCount: 20,
                    candidatesTokenCount: 6,
                    thoughtsTokenCount: 3,
                },
            },
        ],
        {
            candidates: [
                {
                    finishReason: "STOP",
                    content: {
                        parts: [
                            { text: "Look up.", thought: true },
                            { text: "पुणे " },
                            { text: "Again.", thought: true },
                            { text: "🙏" },
                            {
                                functionCall: {
                                    name: "get_weather",
                                    args: { city: "Pune" },
                                },
                            },
                        ],
                    },
                },
            ],
            usageMetadata: {
                promptTokenCount: 20,
                candidatesTokenCount: 6,
                thoughtsTokenCount: 3,
            },
        },
    ],
];

describe("collectLlmStream", () => {
    it.each(pairs)(
        "gives for a streamed %s reply what readLlmResponse gives",
        async (provider, events, plain) => {
            const expected = expectReply(provider, plain);
            const source = events.map(frame);
            expect(expected.toolCalls?.length).toBeGreaterThan(0);
            expect(await collectLlmStream({ source, provider })).toStrictEqual(
                expected,
            );
        },
    );

    it.each(pairs)(
        "reads a %s stream split at every byte, with every line end",
        async (provider, events, plain) => {
            const expected = expectReply(provider, plain);
            const text = events.map(frame).join("");
            for (const lineEnd of ["\n", "\r\n", "\r"]) {
                const bytes = new TextEncoder().encode(
                    text.replaceAll("\n", lineEnd),
                );
                for (let cut = 0; cut <= bytes.length; cut += 1) {
                    const source = [bytes.slice(0, cut), bytes.slice(cut)];
                    expect(
                        await collectLlmStream({ source, provider }),
                    ).toEqual(expected);
                }
                const single = Array.from(bytes, (byte) => Uint8Array.of(byte));
                expect(
                    await collectLlmStream({ source: single, provider }),
                ).toEqual(expected);
            }
        },
        60_000,
    );

    it("rejects a cut-off stream", async () => {
        await expect(
            collectLlmStream({ source: [], provider: "gemini" }),
        ).rejects.toMatchObject({ isCutOff: true });
    });
});

/**
 * What a stream has to give for a plain reply. The turn of Gemini keeps the
 * parts as they were split, and the turn of the Responses API is the output of
 * the last event, so both are checked apart.
 */
function expectReply(
    provider: LlmProviderType,
    plain: object,
): Partial<LlmResponseType> {
    const reply = readLlmResponse({ response: plain, provider })!;
    const isSame = provider === "anthropic" || provider === "openai-chat";

    return isSame ? reply : { ...reply, turn: expect.any(Array) };
}

/** A server-sent event that holds a value as JSON, or a text as it is. */
function frame(value: string | object): string {
    const data = typeof value === "string" ? value : JSON.stringify(value);

    return `data: ${data}\n\n`;
}

/** A Gemini chunk with these parts. */
function gemini(parts: object[]): object {
    return { candidates: [{ content: { parts, role: "model" }, index: 0 }] };
}
