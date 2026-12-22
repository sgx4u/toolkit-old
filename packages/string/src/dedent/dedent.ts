import { removeCommonIndent } from "../utils/lines.util.js";

/**
 * Removes the common leading indent and one leading and trailing newline.
 *
 * A last line of only spaces or tabs counts as the trailing newline. Blank
 * lines do not affect the common indent and become empty. A line ends at
 * `\n`, `\r\n` or `\r`, and keeps that ending. This is the plain-string
 * form. Nothing throws and no input is mutated.
 *
 * @example
 * dedent("\n  a\n    b\n") // "a\n  b"
 * dedent("  a\n  b") // "a\nb"
 * @see {@link stripIndent} Removes the common indent and keeps edge newlines.
 * @see {@link indent} Prefixes every non-empty line.
 */
export function dedent(text: string): string {
    return removeCommonIndent(stripOneEdgeNewline(text), false);
}

/**
 * Removes one leading newline and one trailing newline.
 *
 * `\r\n` counts as one newline. A last line of only spaces or tabs goes
 * with the newline before it. A string that does not start or end with a
 * newline is returned unchanged.
 */
function stripOneEdgeNewline(text: string): string {
    let result = text;
    if (result.startsWith("\r\n")) {
        result = result.slice(2);
    } else if (result.startsWith("\n") || result.startsWith("\r")) {
        result = result.slice(1);
    }

    const lastBreak = lastLineBreakIndex(result);
    if (lastBreak !== -1) {
        const afterBreak =
            result.charCodeAt(lastBreak) === 13 &&
            result.charCodeAt(lastBreak + 1) === 10
                ? lastBreak + 2
                : lastBreak + 1;
        if (
            afterBreak < result.length &&
            isOnlySpacesOrTabs(result.slice(afterBreak))
        ) {
            return result.slice(0, lastBreak);
        }
    }

    if (result.endsWith("\r\n")) return result.slice(0, -2);
    if (result.endsWith("\n") || result.endsWith("\r")) {
        return result.slice(0, -1);
    }

    return result;
}

/** The index of the last `\n`, `\r\n` or `\r`, or `-1`. */
function lastLineBreakIndex(text: string): number {
    for (let index = text.length - 1; index >= 0; index -= 1) {
        const code = text.charCodeAt(index);
        if (code === 10 || code === 13) {
            if (code === 10 && text.charCodeAt(index - 1) === 13) {
                return index - 1;
            }

            return index;
        }
    }

    return -1;
}

/** Whether `text` is empty or only spaces and tabs. */
function isOnlySpacesOrTabs(text: string): boolean {
    for (let index = 0; index < text.length; index += 1) {
        const character = text.charAt(index);
        if (character !== " " && character !== "\t") return false;
    }

    return text.length > 0;
}
