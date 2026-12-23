import { assertOverhead, countOneMessage } from "../utils/token-count.util.js";
import type { CountMessageTokensArgumentsType } from "./count-message-tokens.type.js";

/**
 * Estimates the input tokens of a message list.
 *
 * Each message counts its texts, reasoning, tool call names and arguments, and
 * tool results, plus a fixed overhead. An image or a file counts by
 * `countMediaTokens`, and a provider part by its JSON text. It is an estimate:
 * the provider's own count also depends on the model and on the tools sent.
 *
 * @throws {@link RangeError} When `messageOverheadTokens` is not a non-negative integer.
 * @example
 * countMessageTokens({ messages: [{ role: "user", content: "abcdefgh" }] }) // 6
 * countMessageTokens({ messages: [] }) // 0
 * @see {@link compactMessages} Shortens a chat that is over a limit.
 * @see {@link allocateTokenBudget} Shares a limit between sections.
 */
export function countMessageTokens({
    messages,
    ...options
}: CountMessageTokensArgumentsType): number {
    assertOverhead("countMessageTokens", options.messageOverheadTokens);
    let total = 0;
    for (const message of messages) {
        total += countOneMessage(message, options);
    }

    return total;
}
