/**
 * Turns a message into the text that is counted. When its `content` is a
 * string, that is the string, followed by `tool_calls` and `function_call` as
 * JSON when the message has them. Any other message is the whole message as
 * JSON, so the arguments and the output of an item such as `function_call` or
 * `function_call_output` are counted.
 */
export function readMessageText(message: object): string {
    const {
        content,
        tool_calls: toolCalls,
        function_call: functionCall,
    } = message as {
        content?: unknown;
        tool_calls?: unknown;
        function_call?: unknown;
    };
    if (typeof content !== "string") return JSON.stringify(message);
    const calls = [toolCalls, functionCall]
        .filter((call) => call !== undefined && call !== null)
        .map((call) => JSON.stringify(call));

    return [content, ...calls].join("\n");
}

/**
 * Tells whether kept or chunked messages may start at this one. A tool result
 * may not, so it stays with the call it answers. A tool result is a message
 * with the `role` `"tool"` or `"function"`, a message whose `content` holds a
 * `tool_result` block, a message whose `parts` hold a `functionResponse`, or
 * an item whose `type` ends in `_call_output`, such as
 * `function_call_output`. A `_call` item right after another one may not
 * either, because calls made together are answered after the last of them.
 * Nor may an item right after a `reasoning` item, because an API can refuse
 * one of the two without the other.
 */
export function canStartAtMessage(
    message: object,
    index = 0,
    messages: readonly object[] = [],
): boolean {
    const { role, content, parts } = message as {
        role?: unknown;
        content?: unknown;
        parts?: unknown;
    };
    if (role === "tool" || role === "function") return false;
    if (Array.isArray(content) && content.some(isToolResultBlock)) return false;
    if (Array.isArray(parts) && parts.some(isFunctionResponsePart)) {
        return false;
    }

    const type = readType(message);
    if (type.endsWith("_call_output")) return false;
    const previous = messages[index - 1];
    if (previous === undefined) return true;
    const previousType = readType(previous);
    if (previousType === "reasoning") return false;

    return !(type.endsWith("_call") && previousType.endsWith("_call"));
}

/** Tells whether a block of a message's content is a `tool_result`. */
function isToolResultBlock(block: unknown): boolean {
    return (
        typeof block === "object" &&
        block !== null &&
        readType(block) === "tool_result"
    );
}

/** Tells whether a part of a message holds a Gemini `functionResponse`. */
function isFunctionResponsePart(part: unknown): boolean {
    return (
        typeof part === "object" && part !== null && "functionResponse" in part
    );
}

/** Reads the `type` of an item, or `""` when it has no string one. */
function readType(item: object): string {
    const { type } = item as { type?: unknown };

    return typeof type === "string" ? type : "";
}
