import {
    assertOverhead,
    countOneMessage,
    defaultOverheadTokens,
} from "../utils/token-count.util.js";
import type { PromptMessageType } from "../types/prompt-message.type.js";
import type { CompactMessagesArgumentsType } from "./compact-messages.type.js";

/**
 * Replaces the oldest turns of a chat with a summary when it is over a token
 * limit.
 *
 * A chat that fits comes back as it is, without a call to `summarize`.
 * Otherwise the system messages are kept and moved to the front, the newest
 * messages that fit beside a summary of `summaryTokens` and its message
 * overhead are kept, and `summarize` gets the older ones. Its text follows the system messages as a user message, and an
 * empty text adds none. A tool result is never cut from its call. Tokens are
 * counted as `countMessageTokens` counts them. The input is not changed.
 *
 * @throws {@link RangeError} When `maxTokens` is not a positive integer, or `summaryTokens` or `messageOverheadTokens` not a non-negative integer.
 * @throws {@link RangeError} When the system messages, the summary room and the newest turn do not fit.
 * @throws {@link RangeError} When the summary makes the result too long.
 * @example
 * await compactMessages({
 *     messages: [{ role: "user", content: "Hi" }],
 *     maxTokens: 100,
 *     summarize: () => "unused",
 * })
 * // [{ role: "user", content: "Hi" }]
 * @see {@link countMessageTokens} Counts a list.
 */
export async function compactMessages({
    messages,
    maxTokens,
    summarize,
    summaryTokens = Math.floor(maxTokens / 4),
    ...options
}: CompactMessagesArgumentsType): Promise<PromptMessageType[]> {
    assertLimits(maxTokens, summaryTokens);
    assertOverhead("compactMessages", options.messageOverheadTokens);
    const counts = messages.map((message) => countOneMessage(message, options));
    const total = counts.reduce((sum, count) => sum + count, 0);
    if (total <= maxTokens) return [...messages];

    const system = messages.filter((message) => message.role === "system");
    const chat = messages.filter((message) => message.role !== "system");
    const chatCounts = counts.filter(
        (count, index) => messages[index]!.role !== "system",
    );
    const chatTotal = chatCounts.reduce((sum, count) => sum + count, 0);
    const room = maxTokens - (total - chatTotal);
    // The summary message costs its overhead too.
    const reserved =
        summaryTokens === 0
            ? 0
            : summaryTokens +
              (options.messageOverheadTokens ?? defaultOverheadTokens);
    const start = findStart(chat, chatCounts, room - reserved);
    if (start === undefined) {
        throw new RangeError(
            `compactMessages: maxTokens must be at least the system messages, summaryTokens and the newest turn, received ${maxTokens}`,
        );
    }

    const summary = await summarize(chat.slice(0, start));
    const summaries: PromptMessageType[] =
        summary === "" ? [] : [{ role: "user", content: summary }];
    let used = 0;
    for (const count of chatCounts.slice(start)) used += count;
    for (const message of summaries) used += countOneMessage(message, options);
    if (used > room) {
        throw new RangeError(
            `compactMessages: summary must fit in the ${summaryTokens} tokens of summaryTokens, received a result of ${used + total - chatTotal} tokens`,
        );
    }

    return [...system, ...summaries, ...chat.slice(start)];
}

/** Throws for a limit that would give a wrong result. */
function assertLimits(maxTokens: number, summaryTokens: number): void {
    if (!(Number.isInteger(maxTokens) && maxTokens > 0)) {
        throw new RangeError(
            `compactMessages: maxTokens must be a positive integer, received ${maxTokens}`,
        );
    }
    if (!(Number.isInteger(summaryTokens) && summaryTokens >= 0)) {
        throw new RangeError(
            `compactMessages: summaryTokens must be a non-negative integer, received ${summaryTokens}`,
        );
    }
}

/**
 * The earliest index, after the first message, from which the rest fits in
 * `room` and does not begin with a tool result.
 */
function findStart(
    chat: PromptMessageType[],
    counts: number[],
    room: number,
): number | undefined {
    let start: number | undefined;
    let used = 0;
    for (let index = chat.length - 1; index > 0; index -= 1) {
        used += counts[index]!;
        if (used > room) break;
        if (chat[index]!.role !== "tool") start = index;
    }

    return start;
}
