import type {
    PromptMessageType,
    PromptPartType,
    PromptToolMessageType,
} from "../types/prompt-message.type.js";
import {
    addProviderFields,
    createPartError,
    getParts,
    getToolCalls,
    isEmptyText,
    isNode,
    readArgumentsObject,
    type NodeType,
} from "../utils/message.util.js";
import type {
    GeminiContentType,
    GeminiPartType,
    GeminiRequestType,
} from "./to-gemini-contents.type.js";

/**
 * Converts the message list to the `systemInstruction` and `contents` of
 * Gemini's `generateContent`.
 *
 * Every system message is moved into `systemInstruction`, assistant turns get
 * the role `model`, and neighbouring turns of one role are merged, so parallel
 * calls are followed by their results together. A tool result becomes a
 * `functionResponse` whose `response` is the result when it is a JSON object,
 * `{ result }` otherwise, and `{ error }` for a failed call. A file name is
 * left out. Empty texts are left out. A part with no place in this format is
 * an error.
 *
 * Gemini 3 and newer refuse a tool call of the current turn without the
 * signature they put on it. For a call another model made, set its
 * `thoughtSignature` to `"skip_thought_signature_validator"`.
 *
 * Shapes checked against the
 * [API reference](https://aistudio.google.com/api-reference/caching) and the
 * [thought signature guide](https://aistudio.google.com/docs/thought-signatures?generate-content=true)
 * on 2026-12-23.
 *
 * @throws {@link RangeError} When a part has no place in this format.
 * @throws {@link RangeError} When a result has no name and its call is not in the list, or call arguments are not an object.
 * @example
 * toGeminiContents([
 *     { role: "system", content: "Be brief." },
 *     { role: "user", content: "Hi" },
 * ])
 * // { systemInstruction: { parts: [{ text: "Be brief." }] }, contents: [{ role: "user", parts: [{ text: "Hi" }] }] }
 * @see {@link toOpenAiMessages} Converts to OpenAI's shape.
 * @see {@link toAnthropicMessages} Converts to Anthropic's shape.
 */
export function toGeminiContents(
    messages: readonly PromptMessageType[],
): GeminiRequestType {
    const system: GeminiPartType[] = [];
    const contents: GeminiContentType[] = [];
    const callNames = new Map<string, string>();
    for (const message of messages) {
        for (const call of getToolCalls(message)) {
            if (call.id !== undefined) callNames.set(call.id, call.name);
        }
        const parts =
            message.role === "tool"
                ? [toFunctionResponse(message, callNames)]
                : getParts(message.content)
                      .filter((part) => !isEmptyText(part))
                      .map((part) => toPart(part, message.role));
        if (message.role === "system") {
            for (const part of parts) system.push(part);
        } else if (parts.length > 0) {
            const role = message.role === "assistant" ? "model" : "user";
            const previous = contents.at(-1);
            if (previous?.role === role) {
                for (const part of parts) previous.parts.push(part);
            } else {
                contents.push(
                    addProviderFields(
                        { role, parts },
                        message,
                        "gemini",
                    ) as GeminiContentType,
                );
            }
        }
    }

    return system.length === 0
        ? { contents }
        : { systemInstruction: { parts: system }, contents };
}

/** The `functionResponse` part of a tool message. */
function toFunctionResponse(
    message: PromptToolMessageType,
    callNames: Map<string, string>,
): GeminiPartType {
    const id = message.toolCallId;
    const name =
        message.name ?? (id === undefined ? undefined : callNames.get(id));
    if (name === undefined) {
        throw new RangeError(
            "toGeminiContents: name of a tool result must be given, received undefined",
        );
    }
    const texts: string[] = [];
    const media: GeminiPartType[] = [];
    for (const part of getParts(message.content)) {
        if (part.type === "text") texts.push(part.text);
        else media.push(toPart(part, "tool"));
    }
    const response: NodeType = { name, response: toResponse(texts, message) };
    if (id !== undefined) response["id"] = id;
    if (media.length > 0) response["parts"] = media;

    return addProviderFields({ functionResponse: response }, message, "gemini");
}

/** The `response` object of a tool result. */
function toResponse(
    texts: string[],
    { isError }: PromptToolMessageType,
): NodeType {
    const text = texts.join("\n");
    if (isError) return { error: text };
    try {
        const value = JSON.parse(text) as unknown;
        if (isNode(value)) return value;
    } catch {
        // Plain text.
    }

    return { result: text };
}

/** The Gemini part of a part of a message with the given role. */
function toPart(part: PromptPartType, role: string): GeminiPartType {
    let result: GeminiPartType;
    if (part.type === "provider" && part.provider === "gemini") {
        return part.value;
    } else if (part.type === "text") {
        result = { text: part.text };
    } else if (
        role !== "system" &&
        (part.type === "image" || part.type === "file")
    ) {
        result =
            part.url === undefined
                ? {
                      inlineData: {
                          mimeType: part.mediaType,
                          data: part.data,
                      },
                  }
                : {
                      fileData:
                          part.mediaType === undefined
                              ? { fileUri: part.url }
                              : {
                                    mimeType: part.mediaType,
                                    fileUri: part.url,
                                },
                  };
    } else if (role === "assistant" && part.type === "toolCall") {
        const call: NodeType = {
            name: part.name,
            args: readArgumentsObject("toGeminiContents", part.arguments),
        };
        if (part.id !== undefined) call["id"] = part.id;
        result = { functionCall: call };
    } else if (
        role === "assistant" &&
        part.type === "reasoning" &&
        part.provider === "gemini"
    ) {
        result = { text: part.text, thought: true };
        if (part.signature !== undefined) {
            result["thoughtSignature"] = part.signature;
        }
    } else {
        throw createPartError("toGeminiContents", part, role);
    }
    if (
        (part.type === "text" || part.type === "toolCall") &&
        part.thoughtSignature !== undefined
    ) {
        result["thoughtSignature"] = part.thoughtSignature;
    }

    return addProviderFields(result, part, "gemini");
}
