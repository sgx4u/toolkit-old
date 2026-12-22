/**
 * Turns a message into the text that is counted: its `content` when that is a
 * string, and otherwise the whole message as JSON.
 */
export function readMessageText(message: object): string {
    const content = (message as { content?: unknown }).content;

    return typeof content === "string" ? content : JSON.stringify(message);
}

/**
 * Tells whether kept or chunked messages may start at this one: every message
 * but a tool result, which stays with the call it answers.
 */
export function canStartAtMessage(message: object): boolean {
    return (message as { role?: unknown }).role !== "tool";
}
