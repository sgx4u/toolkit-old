import { createSpanWriter, findSpans } from "../utils/redaction.util.js";
import type {
    CreateRedactionStreamArgumentsType,
    RedactionStreamType,
} from "./create-redaction-stream.type.js";

// Characters kept back so that a value cut by a chunk edge is still whole.
const holdBack = 256;
// The most kept back for a long token or a private key block.
const longestHeld = 8192;
// Characters already written that the next scan still reads, so that a value
// is not seen to start in the middle of a word.
const contextLength = 64;

/**
 * Creates a `TransformStream` that redacts text as it flows, also a value
 * split across chunks.
 *
 * The options are those of `redactText`. The last 256 characters are held
 * back until more text arrives or the stream ends, so shorter text comes out
 * at the end. A longer token without a space, or a private key block, is held
 * up to 8,192 characters; a value longer than that may be written unredacted.
 * A caller's detector sees one window of the text at a time. A new
 * placeholder is kept clear of bracketed text in that window only. The
 * returned `vault` fills as text passes and can be given to
 * `createRestorationStream`. An error thrown by your own `find` or
 * `replacement` errors the stream.
 *
 * @example
 * const { stream, vault } = createRedactionStream();
 * // "Mail jane@exa" then "mple.com" written to `stream` reads "Mail [EMAIL_1]"
 * @see {@link redactText} Redacts a whole text.
 * @see {@link createRestorationStream} Puts the values back in a stream.
 */
export function createRedactionStream(
    input: CreateRedactionStreamArgumentsType = {},
): RedactionStreamType {
    const writer = createSpanWriter(input);
    let context = "";
    let pending = "";

    /** Writes the part of the pending text that more text cannot change. */
    function release(isLast: boolean): string {
        const buffer = context + pending;
        const offset = context.length;
        let cut = isLast ? buffer.length : findCut(buffer);
        if (cut <= offset) return "";

        // A value that began in written text is hidden from here on.
        const spans = findSpans(buffer, input)
            .filter((span) => span.end > offset)
            .map((span) => ({ ...span, start: Math.max(span.start, offset) }));
        cut =
            spans.find((span) => span.start < cut && span.end > cut)?.start ??
            cut;
        const written = writer.write(
            buffer,
            spans.filter((span) => span.end <= cut),
            offset,
            cut,
        ).text;
        context = buffer.slice(Math.max(0, cut - contextLength), cut);
        pending = buffer.slice(cut);

        return written;
    }

    const stream = new TransformStream<string, string>({
        transform: (chunk, controller) => {
            pending += chunk;
            const output = release(false);
            if (output !== "") controller.enqueue(output);
        },
        flush: (controller) => {
            const output = release(true);
            if (output !== "") controller.enqueue(output);
        },
    });

    return { stream, vault: writer.vault };
}

/** Where the text may be cut: before the held tail, token or key block. */
function findCut(buffer: string): number {
    let cut = buffer.length - holdBack;
    if (cut <= 0) return 0;

    const earliest = Math.max(0, buffer.length - longestHeld);
    let tokenStart = cut;
    while (tokenStart > earliest && !/\s/.test(buffer[tokenStart - 1]!)) {
        tokenStart -= 1;
    }
    if (tokenStart === 0 || /\s/.test(buffer[tokenStart - 1]!)) {
        cut = tokenStart;
    }

    const keyStart = buffer.lastIndexOf("-----BEGIN");
    if (keyStart < earliest) return cut;
    const footer = buffer.indexOf("-----END", keyStart);
    const isOpen = footer === -1 || buffer.indexOf("-----", footer + 8) === -1;

    return isOpen ? Math.min(cut, keyStart) : cut;
}
