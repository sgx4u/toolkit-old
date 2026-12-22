/**
 * Turns a message into the text that is counted: its `content` when that is a
 * string, and otherwise the whole message as JSON.
 */
export function readMessageText(message: object): string {
    const content = (message as { content?: unknown }).content;

    return typeof content === "string" ? content : JSON.stringify(message);
}

/**
 * Tells whether kept or chunked messages may start at this one. A tool result
 * may not, so it stays with the call it answers. A tool result is a message
 * with the `role` `"tool"`, a message whose `content` holds a `tool_result`
 * block, or an item whose `type` ends in `_call_output`, such as
 * `function_call_output`. A `_call` item right after another one may not
 * either, because calls made together are answered after the last of them.
 */
export function canStartAtMessage(
    message: object,
    index = 0,
    messages: readonly object[] = [],
): boolean {
    const { role, content } = message as { role?: unknown; content?: unknown };
    if (role === "tool") return false;
    if (Array.isArray(content) && content.some(isToolResultBlock)) return false;

    const type = readType(message);
    if (type.endsWith("_call_output")) return false;
    const previous = messages[index - 1];

    return !(
        type.endsWith("_call") &&
        previous !== undefined &&
        readType(previous).endsWith("_call")
    );
}

/** Tells whether a block of a message's content is a `tool_result`. */
function isToolResultBlock(block: unknown): boolean {
    return (
        typeof block === "object" &&
        block !== null &&
        readType(block) === "tool_result"
    );
}

/** Reads the `type` of an item, or `""` when it has no string one. */
function readType(item: object): string {
    const { type } = item as { type?: unknown };

    return typeof type === "string" ? type : "";
}
