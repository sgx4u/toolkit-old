import { describe, expect, it } from "vitest";
import { parseLlmError } from "../parse-llm-error/parse-llm-error.js";
import type { LlmProviderType } from "../types/llm-provider.type.js";
import { readLlmStream } from "./read-llm-stream.js";
import type {
    LlmStreamErrorType,
    LlmStreamPartType,
    ReadLlmStreamArgumentsType,
} from "./read-llm-stream.type.js";

const stop = { choices: [{ delta: {}, finish_reason: "stop" }] };

describe("readLlmStream parts", () => {
    it("gives Chat Completions deltas, the call, the usage and the finish", async () => {
        expect(
            await read("openai-chat", [
                chat({ role: "assistant", content: "" }),
                chat({ reasoning_content: "Th" }),
                chat({ reasoning_content: "ink" }),
                chat({ content: "Hi" }),
                chat({ tool_calls: [call(0, "a", "f", "")] }),
                chat({ tool_calls: [call(0, undefined, undefined, '{"x"')] }),
                chat({ tool_calls: [call(0, undefined, undefined, ":1}")] }),
                { choices: [{ delta: {}, finish_reason: "tool_calls" }] },
                {
                    choices: [],
                    usage: { prompt_tokens: 3, completion_tokens: 4 },
                },
                "[DONE]",
            ]),
        ).toEqual([
            { type: "reasoning", text: "Th" },
            { type: "reasoning", text: "ink" },
            { type: "text", text: "Hi" },
            delta(0, "a", "f", '{"x"'),
            delta(0, "a", "f", ":1}"),
            toolCall(0, "a", "f", { x: 1 }),
            {
                type: "usage",
                usage: {
                    inputTokens: 3,
                    cachedInputTokens: 0,
                    cacheWriteTokens: 0,
                    outputTokens: 4,
                    reasoningTokens: 0,
                },
            },
            { type: "finish", finishReason: "toolCalls" },
        ]);
    });

    it("keeps apart calls of a server that reuses or leaves out the index", async () => {
        const parts = await read("openai-chat", [
            chat({ tool_calls: [call(0, "a", "f", "{}")] }),
            chat({ tool_calls: [call(0, "b", "g", '{"y"')] }),
            chat({
                tool_calls: [call(undefined, undefined, undefined, ":2}")],
            }),
            stop,
        ]);
        expect(parts.filter((part) => part.type === "toolCall")).toEqual([
            toolCall(0, "a", "f", {}),
            toolCall(1, "b", "g", { y: 2 }),
        ]);
        expect(parts.at(-1)).toEqual({
            type: "finish",
            finishReason: "toolCalls",
        });
    });

    it("reads the older function_call delta and a refusal", async () => {
        const parts = await read("openai-chat", [
            chat({ function_call: { name: "f", arguments: "" } }),
            chat({ function_call: { arguments: '{"a":1}' } }),
            { choices: [{ delta: {}, finish_reason: "function_call" }] },
        ]);
        expect(parts.at(-2)).toEqual(toolCall(0, undefined, "f", { a: 1 }));

        expect(
            (await read("openai-chat", [chat({ refusal: "No." }), stop])).at(
                -1,
            ),
        ).toEqual({ type: "finish", finishReason: "contentFilter" });
    });

    it("reads only the first choice", async () => {
        const parts = await read("openai-chat", [
            { choices: [{ index: 1, delta: { content: "B" } }] },
            { choices: [{ index: 0, delta: { content: "A" } }] },
            stop,
        ]);
        expect(parts).toEqual([
            { type: "text", text: "A" },
            { type: "finish", finishReason: "stop" },
        ]);
    });

    it("skips pings, unknown events, broken data and empty finish reasons", async () => {
        const source = [
            ": keep-alive\n\n",
            "event: ping\ndata: {}\n\n",
            "data: not json\n\n",
            "data: 4\n\n",
            'data: {"choices":[{"delta":{},"finish_reason":""}],"error":null}\n\n',
            frame(stop),
        ];
        expect(await list({ source, provider: "openai-chat" })).toEqual([
            { type: "finish", finishReason: "stop" },
        ]);
    });

    it("closes an Anthropic call left open by a strict tool", async () => {
        const parts = await read("anthropic", [
            {
                type: "content_block_start",
                index: 0,
                content_block: {
                    type: "tool_use",
                    id: "t",
                    name: "f",
                    input: {},
                },
            },
            {
                type: "content_block_delta",
                index: 0,
                delta: { type: "input_json_delta", partial_json: '{"a":1}' },
            },
            { type: "message_delta", delta: { stop_reason: "tool_use" } },
            { type: "message_stop" },
        ]);
        expect(parts.at(-2)).toEqual(toolCall(0, "t", "f", { a: 1 }));
    });

    it("marks arguments a token limit cut off as not valid", async () => {
        const parts = await read("openai-chat", [
            chat({ tool_calls: [call(0, "a", "f", '{"x":')] }),
            { choices: [{ delta: {}, finish_reason: "length" }] },
        ]);
        expect(parts.at(-2)).toMatchObject({
            toolCall: { arguments: '{"x":', isValidArguments: false },
        });
        expect(parts.at(-1)).toEqual({
            type: "finish",
            finishReason: "length",
        });
    });

    it("separates the reasoning summaries of the Responses API", async () => {
        const summary = (index: number, text: string): object => ({
            type: "response.reasoning_summary_text.delta",
            output_index: 0,
            summary_index: index,
            delta: text,
        });
        const parts = await read("openai", [
            summary(0, "A"),
            summary(0, "B"),
            summary(1, "C"),
            { type: "response.completed", response: {} },
        ]);
        expect(
            parts.map((part) => (part.type === "reasoning" ? part.text : "")),
        ).toEqual(["A", "B", "\n\nC", ""]);
    });

    it("reads custom, app and refusal items of the Responses API", async () => {
        const parts = await read("openai", [
            { type: "response.web_search_call.searching", output_index: 0 },
            {
                type: "response.output_item.added",
                output_index: 1,
                item: { type: "custom_tool_call", call_id: "c", name: "run" },
            },
            {
                type: "response.custom_tool_call_input.delta",
                output_index: 1,
                delta: "ls",
            },
            {
                type: "response.output_item.done",
                output_index: 1,
                item: {
                    type: "custom_tool_call",
                    call_id: "c",
                    name: "run",
                    input: "ls",
                },
            },
            {
                type: "response.output_item.done",
                output_index: 2,
                item: {
                    type: "apply_patch_call",
                    call_id: "p",
                    operation: { type: "delete_file" },
                },
            },
            { type: "response.refusal.delta", delta: "No." },
            { type: "response.completed", response: {} },
        ]);
        expect(parts).toEqual([
            delta(0, "c", "run", "ls"),
            toolCall(0, "c", "run", "ls"),
            toolCall(1, "p", "apply_patch_call", {
                operation: { type: "delete_file" },
            }),
            { type: "text", text: "No." },
            { type: "finish", finishReason: "contentFilter" },
        ]);
    });

    it("gives a call whose done event never came from its pieces", async () => {
        const parts = await read("openai", [
            {
                type: "response.output_item.added",
                output_index: 0,
                item: { type: "custom_tool_call", call_id: "c", name: "run" },
            },
            {
                type: "response.custom_tool_call_input.delta",
                output_index: 0,
                delta: "ls",
            },
            { type: "response.completed", response: {} },
        ]);
        expect(parts.at(-2)).toEqual(toolCall(0, "c", "run", "ls"));
    });

    it("reads an incomplete response and a blocked Gemini prompt", async () => {
        expect(
            await read("openai", [
                {
                    type: "response.incomplete",
                    response: {
                        incomplete_details: { reason: "max_output_tokens" },
                    },
                },
            ]),
        ).toEqual([{ type: "finish", finishReason: "length" }]);
        expect(
            await read("gemini", [
                { promptFeedback: { blockReason: "SAFETY" } },
            ]),
        ).toEqual([{ type: "finish", finishReason: "contentFilter" }]);
    });
});

describe("readLlmStream errors", () => {
    it.each<[string, LlmProviderType, string | object, string]>([
        [
            "Anthropic",
            "anthropic",
            {
                type: "error",
                error: { type: "overloaded_error", message: "Overloaded" },
            },
            "overloaded",
        ],
        [
            "Chat Completions",
            "openai-chat",
            { error: { message: "Boom", type: "server_error" } },
            "serverError",
        ],
        [
            "a compatible server with a number code",
            "openai-chat",
            { error: { message: "Boom", code: 429 } },
            "rateLimit",
        ],
        [
            "a Responses error event",
            "openai",
            { type: "error", code: "server_error", message: "Boom" },
            "serverError",
        ],
        [
            "a failed response",
            "openai",
            {
                type: "response.failed",
                response: {
                    error: { code: "rate_limit_exceeded", message: "Boom" },
                },
            },
            "rateLimit",
        ],
        [
            "Gemini",
            "gemini",
            { error: { code: 503, status: "UNAVAILABLE", message: "Boom" } },
            "overloaded",
        ],
    ])(
        "rejects on an error of %s that parseLlmError reads",
        async (_, provider, event, kind) => {
            const error = await fail({ source: [frame(event)], provider });
            expect(error.name).toBe("LlmStreamError");
            expect(error.isCutOff).toBe(false);
            expect(error.message).toContain("the provider sent an error: ");
            expect(parseLlmError(error)?.kind).toBe(kind);
        },
    );

    it("reads an error event and a text error", async () => {
        const source = ['event: error\ndata: {"message":"Boom"}\n\n'];
        const error = await fail({ source, provider: "openai-chat" });
        expect(error.message).toBe(
            "readLlmStream: the provider sent an error: Boom",
        );
        const text = await fail({
            source: [frame({ error: "Down" })],
            provider: "openai-chat",
        });
        expect(text.message).toContain("Down");
        const bare = await fail({
            source: [frame({ type: "error" })],
            provider: "anthropic",
        });
        expect(bare.message).toContain("no message");
    });

    it.each<[LlmProviderType, object[]]>([
        ["openai", [{ type: "response.output_text.delta", delta: "Hi" }]],
        ["openai-chat", [chat({ content: "Hi" })]],
        [
            "anthropic",
            [
                {
                    type: "content_block_start",
                    index: 0,
                    content_block: { type: "tool_use", id: "t", name: "f" },
                },
            ],
        ],
        ["gemini", [{ candidates: [{ content: { parts: [{ text: "H" }] } }] }]],
    ])("reports a cut-off %s stream", async (provider, events) => {
        const parts: LlmStreamPartType[] = [];
        const promise = (async () => {
            const source = events.map(frame);
            for await (const part of readLlmStream({ source, provider })) {
                parts.push(part);
            }
        })();
        await expect(promise).rejects.toMatchObject({
            name: "LlmStreamError",
            isCutOff: true,
            error: undefined,
        });
        expect(parts.map((part) => part.type)).not.toContain("toolCall");
        expect(parts.map((part) => part.type)).not.toContain("finish");
        expect(parseLlmError(await promise.catch((error) => error))).toBe(
            undefined,
        );
    });

    it("gives the usage that had arrived before it rejects", async () => {
        const parts: LlmStreamPartType[] = [];
        await expect(
            (async () => {
                const source = [
                    frame({
                        type: "message_start",
                        message: { usage: { input_tokens: 5 } },
                    }),
                ];
                for await (const part of readLlmStream({
                    source,
                    provider: "anthropic",
                })) {
                    parts.push(part);
                }
            })(),
        ).rejects.toThrow("before the reply was complete");
        expect(parts).toMatchObject([{ usage: { inputTokens: 5 } }]);
    });

    it("rejects Gemini arguments that are streamed in pieces", async () => {
        const source = [
            frame({
                candidates: [
                    {
                        content: {
                            parts: [
                                {
                                    functionCall: {
                                        name: "f",
                                        willContinue: true,
                                    },
                                },
                            ],
                        },
                    },
                ],
            }),
        ];
        await expect(
            fail({ source, provider: "gemini" }),
        ).resolves.toMatchObject({
            isCutOff: false,
            message: expect.stringContaining("streamed"),
        });
    });

    it("leaves a failed request and an abort to their own errors", async () => {
        const response = new Response('{"error":{"type":"x"}}', {
            status: 429,
        });
        await expect(
            list({ source: response, provider: "openai" }),
        ).rejects.toMatchObject({
            name: "ServerSentEventResponseError",
            status: 429,
        });
        await expect(
            list({
                source: [frame(stop)],
                provider: "openai-chat",
                signal: AbortSignal.abort(new Error("stopped")),
            }),
        ).rejects.toThrow("stopped");
        await expect(
            list({
                source: [frame(stop)],
                provider: "openai-chat",
                maximumEventSize: 1,
            }),
        ).rejects.toThrow(RangeError);
    });
});

describe("readLlmStream source", () => {
    it("reads a response", async () => {
        const response = new Response(frame(stop), {
            headers: { "content-type": "text/event-stream" },
        });
        expect(
            await list({ source: response, provider: "openai-chat" }),
        ).toEqual([{ type: "finish", finishReason: "stop" }]);
    });

    it.each([
        ["the caller leaves the loop", frame(chat({ content: "Hi" }))],
        ["the end marker arrives", "data: [DONE]\n\n"],
    ])("cancels the source when %s", async (_, first) => {
        let isCancelled = false;
        const source = new ReadableStream<string>({
            start(controller) {
                controller.enqueue(first);
            },
            cancel() {
                isCancelled = true;
            },
        });
        for await (const part of readLlmStream({
            source,
            provider: "openai-chat",
        })) {
            expect(part).toBeDefined();
            break;
        }
        expect(isCancelled).toBe(true);
    });
});

/** A server-sent event that holds a value as JSON, or a text as it is. */
function frame(value: string | object): string {
    const data = typeof value === "string" ? value : JSON.stringify(value);

    return `data: ${data}\n\n`;
}

/** Every part of a stream. */
async function list(
    stream: ReadLlmStreamArgumentsType,
): Promise<LlmStreamPartType[]> {
    const parts: LlmStreamPartType[] = [];
    for await (const part of readLlmStream(stream)) parts.push(part);

    return parts;
}

/** Every part of a stream of these events. */
async function read(
    provider: LlmProviderType,
    events: (string | object)[],
): Promise<LlmStreamPartType[]> {
    return list({ provider, source: events.map(frame) });
}

/** The error a stream rejects with. */
async function fail(
    stream: ReadLlmStreamArgumentsType,
): Promise<LlmStreamErrorType> {
    return list(stream).then(
        () => {
            throw new Error("expected a rejection");
        },
        (error: LlmStreamErrorType) => error,
    );
}

/** A Chat Completions chunk. */
function chat(value: object): object {
    return { choices: [{ index: 0, delta: value, finish_reason: null }] };
}

/** A tool call piece of Chat Completions. */
function call(
    index: number | undefined,
    id: string | undefined,
    name: string | undefined,
    text: string,
): object {
    return { index, id, function: { name, arguments: text } };
}

/** A `toolCallDelta` part. */
function delta(
    index: number,
    id: string,
    name: string,
    argumentsText: string,
): LlmStreamPartType {
    return { type: "toolCallDelta", index, id, name, argumentsText };
}

/** A `toolCall` part with valid arguments. */
function toolCall(
    index: number,
    id: string | undefined,
    name: string,
    value: unknown,
): LlmStreamPartType {
    return {
        type: "toolCall",
        index,
        toolCall: { id, name, arguments: value, isValidArguments: true },
    };
}
