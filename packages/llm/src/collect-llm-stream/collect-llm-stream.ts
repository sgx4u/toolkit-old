import type { LlmResponseType } from "../read-llm-response/read-llm-response.type.js";
import { readLlmStream } from "../read-llm-stream/read-llm-stream.js";
import type { ReadLlmStreamArgumentsType } from "../read-llm-stream/read-llm-stream.type.js";

/**
 * Reads a whole streamed reply of OpenAI, Anthropic or Gemini into the same
 * shape as a reply that is not streamed.
 *
 * The result is what {@link readLlmResponse} gives for that reply. It reads as {@link readLlmStream} does. A stream that reports an error or is
 * cut off rejects, so a part of a reply is never taken for the whole one.
 *
 * @throws {RangeError} As a rejection, when `maximumEventSize` is not above 0 or one event is longer than it.
 * @throws As a rejection, what {@link readLlmStream} rejects with.
 * @example
 * await collectLlmStream({
 *     provider: "gemini",
 *     source: [
 *         'data: {"candidates":[{"content":{"parts":[{"text":"Hi"}]},"finishReason":"STOP"}]}\n\n',
 *     ],
 * })
 * // { text: "Hi", reasoning: "", toolCalls: [], finishReason: "stop", usage: undefined, turn: [{ text: "Hi" }] }
 * @example
 * const reply = await collectLlmStream({ provider: "anthropic", source: response });
 * if (reply.finishReason === "toolCalls") {
 *     // The next request holds the turn as it is, then one result for each call.
 *     messages.push({ role: "assistant", content: reply.turn });
 *     messages.push({ role: "user", content: results });
 * }
 * @see {@link readLlmStream} Gives the parts as they arrive.
 * @see {@link readLlmResponse} Reads a reply that is not streamed.
 */
export async function collectLlmStream(
    stream: ReadLlmStreamArgumentsType,
): Promise<LlmResponseType> {
    const texts: string[] = [];
    const reasonings: string[] = [];
    const reply: LlmResponseType = {
        text: "",
        reasoning: "",
        toolCalls: [],
        finishReason: "other",
        usage: undefined,
        turn: undefined,
    };

    for await (const part of readLlmStream(stream)) {
        if (part.type === "text") texts.push(part.text);
        else if (part.type === "reasoning") reasonings.push(part.text);
        else if (part.type === "toolCall") reply.toolCalls.push(part.toolCall);
        else if (part.type === "usage") reply.usage = part.usage;
        else if (part.type === "finish") {
            reply.finishReason = part.finishReason;
            reply.turn = part.turn;
        }
    }
    reply.text = texts.join("");
    reply.reasoning = reasonings.join("");

    return reply;
}
