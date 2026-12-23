import { serializeError } from "../serialize-error/serialize-error.js";
import { describeValue } from "../utils/describe.util.js";
import { readProperty } from "../utils/value.util.js";
import type { FormatErrorOptionsType } from "./format-error.type.js";

/**
 * Writes an error with its causes as lines of text, for a log or a terminal.
 *
 * Each error is a line `name: message`, with `[code]` when it has one. A cause
 * follows as `Caused by:`, and the errors of an `AggregateError` follow
 * indented. Other properties are not written. A cycle and a chain deeper than
 * 10 end with `[Circular]` or `[Truncated]`. Messages are not scanned for
 * secrets.
 *
 * @example
 * const cause = Object.assign(new Error("reset"), { code: "ECONNRESET" });
 * formatError(new Error("Could not save", { cause }))
 * // "Error: Could not save\nCaused by: Error: reset [ECONNRESET]"
 *
 * @see {@link serializeError}
 * @see {@link getErrorCauses}
 */
export function formatError(
    error: unknown,
    { includeStack = false }: FormatErrorOptionsType = {},
): string {
    const lines: string[] = [];
    writeLines(serializeError(error, { includeStack }), "", "", lines);

    return lines.join("\n");
}

/** Adds the lines of one serialized error, its errors and its cause. */
function writeLines(
    data: unknown,
    indent: string,
    label: string,
    lines: string[],
): void {
    const name = readProperty(data, "name");
    const message = readProperty(data, "message");
    if (typeof name !== "string" || typeof message !== "string") {
        lines.push(`${indent}${label}${describeValue(data)}`);
        return;
    }

    const code = readProperty(data, "code");
    const suffix = code === undefined ? "" : ` [${String(code)}]`;
    const head = message === "" ? name : `${name}: ${message}`;
    lines.push(
        `${indent}${label}${head.replaceAll("\n", `\n${indent}`)}${suffix}`,
    );
    writeStack(readProperty(data, "stack"), message, indent, lines);

    const errors = readProperty(data, "errors");
    if (Array.isArray(errors)) {
        for (const [index, item] of errors.entries()) {
            const position = `Error ${index + 1} of ${errors.length}: `;
            writeLines(item, `${indent}    `, position, lines);
        }
    }

    const cause = readProperty(data, "cause");
    if (cause !== undefined && cause !== null) {
        writeLines(cause, indent, "Caused by: ", lines);
    }
}

/** Adds the frames of a stack, without the message some engines put first. */
function writeStack(
    stack: unknown,
    message: string,
    indent: string,
    lines: string[],
): void {
    if (typeof stack !== "string") return;
    const messageStart = message === "" ? -1 : stack.indexOf(message);
    const frames =
        messageStart === -1
            ? stack
            : stack.slice(messageStart + message.length);
    for (const frame of frames.split("\n")) {
        const text = frame.trim();
        // V8 writes "at …", Firefox and Safari "name@file".
        if (text.startsWith("at ") || text.includes("@")) {
            lines.push(`${indent}    ${text}`);
        }
    }
}
