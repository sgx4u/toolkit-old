import { readServerSentEvents } from "@sgx4u/sse-toolkit";
import type { ServerSentEventType } from "@sgx4u/sse-toolkit";
import { readLlmResponse } from "../read-llm-response/read-llm-response.js";
import type {
    LlmFinishReasonType,
    LlmResponseType,
    LlmToolCallType,
} from "../read-llm-response/read-llm-response.type.js";
import type { LlmProviderType } from "../types/llm-provider.type.js";
import type {
    LlmStreamErrorType,
    LlmStreamPartType,
    ReadLlmStreamArgumentsType,
} from "./read-llm-stream.type.js";

type NodeType = Record<string, unknown>;

/** A tool call whose arguments are still arriving. */
type PendingCallType = {
    index: number;
    id: string | undefined;
    name: string;
    texts: string[];
    /** The arguments to use when no text arrives. */
    input: unknown;
    isFreeText: boolean;
};

/** What has been read of one reply so far. */
type StateType = {
    provider: LlmProviderType;
    /** The calls not given yet, by the number the provider uses for them. */
    pending: Map<unknown, PendingCallType>;
    lastSlot: unknown;
    callCount: number;
    givenCount: number;
    reasoningBlock: unknown;
    thoughtBlock: number;
    usage: NodeType | undefined;
    finishReason: LlmFinishReasonType | undefined;
    isRefused: boolean;
    /** Whether the provider's end marker arrived. */
    isEnded: boolean;
    parts: LlmStreamPartType[];
};

const readers: Readonly<
    Record<LlmProviderType, (data: NodeType, state: StateType) => void>
> = {
    openai: readResponsesEvent,
    "openai-chat": readChatChunk,
    anthropic: readMessageEvent,
    gemini: readContentChunk,
};

/**
 * Reads the streamed reply of OpenAI, Anthropic or Gemini one part at a time:
 * text, reasoning, tool calls, token usage and the finish reason.
 *
 * Parts come as they arrive. A `"toolCall"` is given only when its arguments
 * are complete, and no call of a cut-off stream is given unless the provider
 * had closed it. Deltas exist only where the provider streams arguments, so
 * Gemini gives none. `"usage"` comes at most once, after the reply's content,
 * also before the error of a failed stream when counts had arrived.
 * `"finish"` is the last part, with the finish reasons of
 * {@link readLlmResponse}. Only the first choice or candidate is read.
 * Events it does not know, such as pings and the provider's own tools, are
 * skipped, and so is data that is not a JSON object.
 *
 * Reading stops at the provider's end marker: `[DONE]`, `message_stop` or
 * `response.completed`. A stream that ends without one and without a finish
 * reason was cut off, and the loop rejects. Leaving the loop early cancels
 * the source. A `Response` must have a 2xx status and the content type
 * `text/event-stream`. For a failed request, read the body of
 * `error.response` and give it to {@link parseLlmError}.
 *
 * Token counts of Chat Completions arrive only when the request sets
 * `stream_options: { include_usage: true }`. Gemini function call arguments
 * that are streamed in pieces, a Vertex AI option, are not read and reject.
 * The event formats follow the providers' documentation of 2026-12-23:
 * https://platform.claude.com/docs/en/build-with-claude/streaming,
 * https://developers.openai.com/api/reference/resources/chat/subresources/completions/streaming-events,
 * https://developers.openai.com/api/reference/resources/responses/streaming-events
 * and https://ai.google.dev/api/generate-content.
 *
 * @throws {RangeError} As a rejection of the loop, when `maximumEventSize` is not above 0 or one event is longer than it.
 * @throws As a rejection of the loop, a {@link LlmStreamErrorType} for an error in the stream or a cut-off stream, the error of a response that is not an event stream, the reason of `signal`, or the error of the source.
 * @example
 * const source = [
 *     'data: {"choices":[{"delta":{"content":"Hi"}}]}\n\n',
 *     'data: {"choices":[{"delta":{},"finish_reason":"stop"}]}\n\n',
 *     "data: [DONE]\n\n",
 * ];
 * for await (const part of readLlmStream({ source, provider: "openai-chat" })) {
 *     part // { type: "text", text: "Hi" }, then { type: "finish", finishReason: "stop" }
 * }
 * @see {@link collectLlmStream} Gives the whole reply at once.
 * @see {@link readLlmResponse} Reads a reply that is not streamed.
 */
export async function* readLlmStream({
    source,
    provider,
    signal,
    maximumEventSize,
}: ReadLlmStreamArgumentsType): AsyncGenerator<
    LlmStreamPartType,
    void,
    undefined
> {
    const state = createState(provider);
    const events = readServerSentEvents({
        source,
        ...(signal !== undefined && { signal }),
        ...(maximumEventSize !== undefined && { maximumEventSize }),
    });

    for await (const event of events) {
        const failure = readEvent(event, state);
        yield* state.parts.splice(0);
        if (failure !== undefined) {
            yield* readUsagePart(state);
            throw failure;
        }
        if (state.isEnded) break;
    }

    if (!state.isEnded && state.finishReason === undefined) {
        yield* readUsagePart(state);
        throw createStreamError(
            "the stream ended before the reply was complete",
            undefined,
            true,
        );
    }

    givePendingCalls(state);
    yield* state.parts;
    yield* readUsagePart(state);
    yield { type: "finish", finishReason: readEndReason(state) };
}

/** The state before the first event. */
function createState(provider: LlmProviderType): StateType {
    return {
        provider,
        pending: new Map(),
        lastSlot: undefined,
        callCount: 0,
        givenCount: 0,
        reasoningBlock: undefined,
        thoughtBlock: 0,
        usage: undefined,
        finishReason: undefined,
        isRefused: false,
        isEnded: false,
        parts: [],
    };
}

/** Reads one event into the state, and gives the error it reports. */
function readEvent(
    event: ServerSentEventType,
    state: StateType,
): LlmStreamErrorType | undefined {
    if (event.data === "[DONE]") {
        state.isEnded = true;
        return undefined;
    }
    let data: unknown;
    try {
        data = JSON.parse(event.data);
    } catch {
        data = event.event === "error" ? { message: event.data } : undefined;
    }

    const error = readSentError(event.event, data, state.provider);
    if (error !== undefined) return createSentError(error);
    if (!isNode(data)) return undefined;
    if (hasStreamedArguments(data, state.provider)) {
        return createStreamError(
            "streamed function call arguments are not supported",
            undefined,
        );
    }
    if (state.provider === "openai" && data["type"] === "response.failed") {
        const response = toNode(data["response"]);
        readResponsesUsage(response, state);
        return createSentError({ param: null, ...toNode(response["error"]) });
    }
    readers[state.provider](data, state);

    return undefined;
}

/** The usage part, when counts have arrived. */
function readUsagePart(state: StateType): LlmStreamPartType[] {
    const { provider, usage } = state;
    if (usage === undefined) return [];
    const replies: Record<LlmProviderType, NodeType> = {
        openai: { output: [], usage },
        "openai-chat": { choices: [{ message: {} }], usage },
        anthropic: { type: "message", content: [], usage },
        gemini: { candidates: [{}], usageMetadata: usage },
    };

    return [
        {
            type: "usage",
            usage: readReply(provider, replies[provider])!.usage!,
        },
    ];
}

/** The error for a stream that cannot give a whole reply. */
function createStreamError(
    message: string,
    error: unknown,
    isCutOff: boolean = false,
): LlmStreamErrorType {
    return Object.assign(new Error(`readLlmStream: ${message}`), {
        name: "LlmStreamError" as const,
        error,
        isCutOff,
    });
}

/** Gives every call that is still open, in the order they started. */
function givePendingCalls(state: StateType): void {
    for (const pending of state.pending.values()) {
        givePendingCall(pending, state);
    }
    state.pending.clear();
}

/** The finish reason of the reply, decided as for a whole one. */
function readEndReason(state: StateType): LlmFinishReasonType {
    const reason = state.finishReason ?? "other";
    if (reason !== "stop") return reason;
    if (state.isRefused) return "contentFilter";

    return state.givenCount > 0 ? "toolCalls" : "stop";
}

/** The error an event reports, in the shape `parseLlmError` reads. */
function readSentError(
    eventName: string,
    data: unknown,
    provider: LlmProviderType,
): unknown {
    const node = toNode(data);
    const isErrorEvent = eventName === "error" || node["type"] === "error";
    // The Anthropic shape is the whole body.
    if (provider === "anthropic") return isErrorEvent ? node : undefined;

    const nested = node["error"];
    const error = isNode(nested)
        ? nested
        : typeof nested === "string"
          ? { message: nested }
          : isErrorEvent
            ? node
            : undefined;
    if (error === undefined || provider === "gemini") return error;

    // `param` marks an error as one of OpenAI when it has no `type`.
    return { param: null, ...error };
}

/** The error to reject with for an error the provider sent. */
function createSentError(error: unknown): LlmStreamErrorType {
    // The Anthropic body holds its message one level down.
    const { message } = toNode(toNode(error)["error"] ?? error);

    return createStreamError(
        `the provider sent an error: ${toText(message) || "no message"}`,
        error,
    );
}

/** Whether a Gemini chunk holds a function call that is still unfinished. */
function hasStreamedArguments(
    data: NodeType,
    provider: LlmProviderType,
): boolean {
    if (provider !== "gemini") return false;

    return toNodes(data["candidates"]).some((candidate) =>
        toNodes(toNode(candidate["content"])["parts"]).some((part) => {
            const call = toNode(part["functionCall"]);
            return "partialArgs" in call || call["willContinue"] === true;
        }),
    );
}

/** Keeps the token counts of a Responses API `response` object. */
function readResponsesUsage(response: NodeType, state: StateType): void {
    if (isNode(response["usage"])) state.usage = response["usage"];
}

/** Reads one `chat.completion.chunk`. */
function readChatChunk(data: NodeType, state: StateType): void {
    if (isNode(data["usage"])) state.usage = data["usage"];
    const choice = toNodes(data["choices"]).find(
        (item) => (item["index"] ?? 0) === 0,
    );
    if (choice === undefined) return;

    const delta = toNode(choice["delta"]);
    const { content, refusal } = delta;
    const piece = readReply(state.provider, {
        choices: [
            {
                message: {
                    content,
                    reasoning_content: delta["reasoning_content"],
                    reasoning: delta["reasoning"],
                },
            },
        ],
    });
    addReasoning(piece?.reasoning ?? "", "chat", state);
    addText(piece?.text ?? "", state);
    if (toText(refusal)) {
        state.isRefused = true;
        addText(toText(refusal), state);
    }
    for (const call of toNodes(delta["tool_calls"])) readChatCall(call, state);
    const legacy = delta["function_call"];
    if (isNode(legacy)) {
        readChatCall({ index: "function_call", function: legacy }, state);
    }
    const reason = choice["finish_reason"];
    if (typeof reason === "string" && reason !== "") {
        state.finishReason = readReply(state.provider, {
            choices: [{ finish_reason: reason, message: {} }],
        })!.finishReason;
        givePendingCalls(state);
    }
}

/** Reads one event of the OpenAI Responses API. */
function readResponsesEvent(data: NodeType, state: StateType): void {
    const type = toText(data["type"]);
    const slot = data["output_index"];
    if (type === "response.output_text.delta") {
        addText(toText(data["delta"]), state);
    } else if (type === "response.refusal.delta") {
        state.isRefused = true;
        addText(toText(data["delta"]), state);
    } else if (
        type === "response.reasoning_summary_text.delta" ||
        type === "response.reasoning_text.delta"
    ) {
        const block = `${type} ${String(slot)} ${String(data["summary_index"] ?? data["content_index"])}`;
        addReasoning(toText(data["delta"]), block, state);
    } else if (type === "response.output_item.added") {
        openItemCall(toNode(data["item"]), slot, state);
    } else if (
        type === "response.function_call_arguments.delta" ||
        type === "response.custom_tool_call_input.delta"
    ) {
        const pending = state.pending.get(slot);
        if (pending) addArguments(pending, data["delta"], state);
    } else if (type === "response.output_item.done") {
        const item = toNode(data["item"]);
        const call = readReply(state.provider, { output: [item] })!
            .toolCalls[0];
        if (call === undefined) return;
        const index = state.pending.get(slot)?.index ?? state.callCount++;
        state.pending.delete(slot);
        giveCall(index, call, state);
    } else if (
        type === "response.completed" ||
        type === "response.incomplete"
    ) {
        const response = toNode(data["response"]);
        readResponsesUsage(response, state);
        state.finishReason = readReply(state.provider, {
            status: type.slice("response.".length),
            incomplete_details: response["incomplete_details"],
            output: [],
        })!.finishReason;
        state.isEnded = true;
    }
}

/** Reads one event of the Anthropic Messages API. */
function readMessageEvent(data: NodeType, state: StateType): void {
    const { type, index } = data;
    if (type === "message_start") {
        addUsage(toNode(data["message"])["usage"], state);
    } else if (type === "content_block_start") {
        const block = toNode(data["content_block"]);
        if (block["type"] === "text") addText(toText(block["text"]), state);
        if (block["type"] === "thinking") {
            addReasoning(toText(block["thinking"]), index, state);
        }
        if (block["type"] !== "tool_use") return;
        const pending = openCall(index, state);
        pending.id = toText(block["id"]) || undefined;
        pending.name = toText(block["name"]);
        pending.input = block["input"];
    } else if (type === "content_block_delta") {
        const delta = toNode(data["delta"]);
        if (delta["type"] === "text_delta") {
            addText(toText(delta["text"]), state);
        } else if (delta["type"] === "thinking_delta") {
            addReasoning(toText(delta["thinking"]), index, state);
        } else if (delta["type"] === "input_json_delta") {
            const pending = state.pending.get(index);
            if (pending) addArguments(pending, delta["partial_json"], state);
        }
    } else if (type === "content_block_stop") {
        const pending = state.pending.get(index);
        if (pending === undefined) return;
        state.pending.delete(index);
        givePendingCall(pending, state);
    } else if (type === "message_delta") {
        addUsage(data["usage"], state);
        const reason = toNode(data["delta"])["stop_reason"];
        if (typeof reason !== "string") return;
        state.finishReason = readReply(state.provider, {
            type: "message",
            content: [],
            stop_reason: reason,
        })!.finishReason;
    } else if (type === "message_stop") {
        state.isEnded = true;
    }
}

/** Reads one `GenerateContentResponse` chunk of Gemini. */
function readContentChunk(data: NodeType, state: StateType): void {
    addUsage(data["usageMetadata"], state);
    if ("blockReason" in toNode(data["promptFeedback"])) {
        state.finishReason = "contentFilter";
    }
    const candidate = toNodes(data["candidates"]).find(
        (item) => (item["index"] ?? 0) === 0,
    );
    if (candidate === undefined) return;

    for (const part of toNodes(toNode(candidate["content"])["parts"])) {
        if (isNode(part["functionCall"])) {
            const call = readReply(state.provider, {
                candidates: [{ content: { parts: [part] } }],
            })!.toolCalls[0]!;
            state.thoughtBlock += 1;
            giveCall(state.callCount++, call, state);
        } else if (part["thought"]) {
            addReasoning(toText(part["text"]), state.thoughtBlock, state);
        } else if (toText(part["text"])) {
            state.thoughtBlock += 1;
            addText(toText(part["text"]), state);
        }
    }
    const reason = candidate["finishReason"];
    if (typeof reason === "string" && reason !== "FINISH_REASON_UNSPECIFIED") {
        state.finishReason = readReply(state.provider, {
            candidates: [{ finishReason: reason }],
        })!.finishReason;
    }
}

/** Reads a piece of a stream as the whole reply it is shaped like. */
function readReply(
    provider: LlmProviderType,
    response: NodeType,
): LlmResponseType | undefined {
    return readLlmResponse({ response, provider });
}

/** Parses the arguments of a finished call and gives it. */
function givePendingCall(pending: PendingCallType, state: StateType): void {
    const { index, id, name, texts, input, isFreeText } = pending;
    const text = texts.join("");
    let call: LlmToolCallType = {
        id,
        name,
        arguments: isFreeText ? text : input,
        isValidArguments: true,
    };
    if (!isFreeText && text !== "") {
        // The same parsing as for the JSON text of a whole reply.
        const parsed = readReply("openai-chat", {
            choices: [
                {
                    message: {
                        tool_calls: [
                            {
                                function: {
                                    arguments: text,
                                },
                            },
                        ],
                    },
                },
            ],
        })!.toolCalls[0]!;
        call = {
            ...call,
            arguments: parsed.arguments,
            isValidArguments: parsed.isValidArguments,
        };
    }
    giveCall(index, call, state);
}

/** Adds one piece of a tool call of Chat Completions. */
function readChatCall(call: NodeType, state: StateType): void {
    const called = toNode(call["function"]);
    const id = toText(call["id"]) || undefined;
    // Some servers send no index: the piece belongs to the call before it.
    let slot = call["index"] ?? state.lastSlot;
    let pending = state.pending.get(slot);
    // Some send one index for every call, and only the id tells them apart.
    if (pending?.id !== undefined && id !== undefined && pending.id !== id) {
        slot = id;
        pending = state.pending.get(slot);
    }
    pending ??= openCall(slot, state);
    state.lastSlot = slot;
    pending.id ??= id;
    pending.name ||= toText(called["name"]);
    addArguments(pending, called["arguments"], state);
}

/** Adds a piece of reasoning, a blank line between two blocks of it. */
function addReasoning(text: string, block: unknown, state: StateType): void {
    if (text === "") return;
    const isNewBlock =
        state.reasoningBlock !== undefined && state.reasoningBlock !== block;
    state.reasoningBlock = block;
    state.parts.push({
        type: "reasoning",
        text: isNewBlock ? `\n\n${text}` : text,
    });
}

/** Adds a piece of answer text. */
function addText(text: string, state: StateType): void {
    if (text !== "") state.parts.push({ type: "text", text });
}

/** Starts a function or custom tool call of the Responses API. */
function openItemCall(item: NodeType, slot: unknown, state: StateType): void {
    const isFreeText = item["type"] === "custom_tool_call";
    if (!isFreeText && item["type"] !== "function_call") return;

    const pending = openCall(slot, state);
    pending.id = toText(item["call_id"]) || undefined;
    pending.name = toText(item["name"]);
    pending.isFreeText = isFreeText;
}

/** Adds a piece of a call's arguments. */
function addArguments(
    pending: PendingCallType,
    value: unknown,
    state: StateType,
): void {
    const argumentsText = toText(value);
    if (argumentsText === "") return;
    pending.texts.push(argumentsText);
    const { index, id, name } = pending;
    state.parts.push({
        type: "toolCallDelta",
        index,
        id,
        name,
        argumentsText,
    });
}

/** Starts a tool call under the number the provider uses for it. */
function openCall(slot: unknown, state: StateType): PendingCallType {
    const pending: PendingCallType = {
        index: state.callCount++,
        id: undefined,
        name: "",
        texts: [],
        input: {},
        isFreeText: false,
    };
    state.pending.set(slot, pending);

    return pending;
}

/** Adds a whole tool call. */
function giveCall(
    index: number,
    toolCall: LlmToolCallType,
    state: StateType,
): void {
    state.givenCount += 1;
    state.parts.push({ type: "toolCall", index, toolCall });
}

/** Keeps the counts that arrived, a later one replacing an earlier one. */
function addUsage(usage: unknown, state: StateType): void {
    if (!isNode(usage)) return;
    const counts = Object.entries(usage).filter(([, value]) => value !== null);
    state.usage = { ...state.usage, ...Object.fromEntries(counts) };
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

/** Whether `value` is an object and not an array. */
function isNode(value: unknown): value is NodeType {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
