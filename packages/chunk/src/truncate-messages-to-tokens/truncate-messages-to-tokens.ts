import { estimateTokenCount } from "../estimate-token-count/estimate-token-count.js";
import { assertMaxTokens } from "../utils/chunk-options.util.js";
import type { TruncateMessagesToTokensArgumentsType } from "./truncate-messages-to-tokens.type.js";

/**
 * Fits a chat history to a token limit by keeping the leading system messages
 * and the newest messages that fit.
 *
 * A history that fits is returned as the same message objects, in the same
 * order. Otherwise the leading system messages are always kept, and the
 * newest messages are kept as one unbroken run that ends at the last message.
 * The run starts at a message that `canStartRun` allows, so a tool result can
 * stay with the call it answers: pass a callback that returns `false` for a
 * tool result. Each kept message is turned into text with `toText`, those
 * texts are joined with `separator`, and `overheadTokens` is added once per
 * kept message. The input is not changed.
 *
 * @returns The kept messages, the same objects in the same order.
 * @throws {@link RangeError} When `maxTokens` is not a positive integer.
 * @throws {@link RangeError} When `overheadTokens` is not a non-negative integer.
 * @throws {@link RangeError} When the leading system messages alone count more than `maxTokens`.
 * @throws {@link RangeError} When the last message, with the messages that must stay with it and the system messages, counts more than `maxTokens`.
 * @example
 * const countTokens = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
 * const messages = [
 *     { role: "system", content: "Be brief." },
 *     { role: "user", content: "One two three" },
 *     { role: "assistant", content: "Four five" },
 *     { role: "user", content: "Six seven" },
 * ];
 * truncateMessagesToTokens({ messages, maxTokens: 6, countTokens })
 * // [{ role: "system", content: "Be brief." }, { role: "assistant", content: "Four five" }, { role: "user", content: "Six seven" }]
 * @example
 * const countTokens = (text: string) => text.length;
 * const messages = [
 *     { role: "user", content: "Weather?" },
 *     { role: "assistant", content: "Calling." },
 *     { role: "tool", content: "Sunny." },
 * ];
 * truncateMessagesToTokens({
 *     messages,
 *     maxTokens: 20,
 *     countTokens,
 *     canStartRun: (message) => message.role !== "tool",
 * })
 * // the tool result stays with the assistant call, or both are dropped together
 * @see {@link chunkMessages} Splits a chat history into chunks that fit a token limit.
 * @see {@link selectWithinTokenBudget} Picks ranked passages that fit a token budget.
 * @see {@link truncateTextToTokens} Shortens a plain text instead of a history.
 * @see {@link estimateTokenCount} The token counter used when `countTokens` is not passed.
 */
export function truncateMessagesToTokens<MessageType extends object>({
    messages,
    maxTokens,
    countTokens = estimateTokenCount,
    toText = defaultToText,
    overheadTokens = 0,
    separator = "\n",
    isSystem = defaultIsSystem,
    canStartRun = defaultCanStartRun,
}: TruncateMessagesToTokensArgumentsType<MessageType>): MessageType[] {
    assertMaxTokens("truncateMessagesToTokens", maxTokens);
    if (!Number.isInteger(overheadTokens) || overheadTokens < 0) {
        throw new RangeError(
            `truncateMessagesToTokens: overheadTokens must be a non-negative integer, received ${overheadTokens}`,
        );
    }

    const texts = messages.map((message) => toText(message));
    let systemCount = 0;
    while (
        systemCount < messages.length &&
        isSystem(messages[systemCount]!, systemCount)
    ) {
        systemCount += 1;
    }

    /** Tells whether the system messages and the messages from `start` on fit. */
    const fitsFrom = (start: number): boolean => {
        const kept = [...texts.slice(0, systemCount), ...texts.slice(start)];

        return (
            countTokens(kept.join(separator)) + overheadTokens * kept.length <=
            maxTokens
        );
    };

    if (fitsFrom(systemCount)) return [...messages];
    if (!fitsFrom(messages.length)) {
        throw new RangeError(
            `truncateMessagesToTokens: maxTokens must be at least the token count of the system messages, received ${maxTokens}`,
        );
    }

    const starts: number[] = [];
    for (let index = systemCount + 1; index < messages.length; index += 1) {
        if (canStartRun(messages[index]!, index, messages)) starts.push(index);
    }
    const start = findEarliestFit(starts, fitsFrom);
    if (start === undefined) {
        throw new RangeError(
            `truncateMessagesToTokens: maxTokens must be at least the token count of the last message with the messages kept with it, received ${maxTokens}`,
        );
    }

    return [...messages.slice(0, systemCount), ...messages.slice(start)];
}

/**
 * The first of `starts` whose run fits, found by halving, or `undefined` when
 * not even the last one fits. A later start leaves messages out, so it fits
 * whenever an earlier one does.
 */
function findEarliestFit(
    starts: readonly number[],
    fitsFrom: (start: number) => boolean,
): number | undefined {
    let low = 0;
    let high = starts.length;
    while (low < high) {
        const middle = Math.floor((low + high) / 2);
        if (fitsFrom(starts[middle]!)) high = middle;
        else low = middle + 1;
    }

    return starts[low];
}

/** Turns a message into text: its string `content`, or the JSON of the message. */
function defaultToText(message: object): string {
    const content = (message as { content?: unknown }).content;

    return typeof content === "string" ? content : JSON.stringify(message);
}

/** Tells whether a message is a system or developer message by its `role`. */
function defaultIsSystem(message: object): boolean {
    const role = (message as { role?: unknown }).role;

    return role === "system" || role === "developer";
}

/** Lets every message start the kept run. */
function defaultCanStartRun(): boolean {
    return true;
}
