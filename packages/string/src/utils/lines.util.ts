/**
 * Splits text on `\n`, `\r\n` and `\r`.
 *
 * Only those three are line breaks. A break at the end makes a last empty
 * line, and an empty string is one empty line. The separators are not kept.
 *
 * @example
 * splitLineTexts("a\nb\r\nc") // ["a", "b", "c"]
 */
export function splitLineTexts(text: string): string[] {
    return text.split(/\r\n|\n|\r/u);
}

/**
 * The line-break sequences of `text`, in order, so a rewrite can keep each
 * original ending.
 *
 * @example
 * readLineBreaks("a\r\nb\nc") // ["\r\n", "\n"]
 */
export function readLineBreaks(text: string): string[] {
    const breaks: string[] = [];
    let index = 0;
    while (index < text.length) {
        const code = text.charCodeAt(index);
        if (code === 13) {
            if (text.charCodeAt(index + 1) === 10) {
                breaks.push("\r\n");
                index += 2;
                continue;
            }

            breaks.push("\r");
            index += 1;
            continue;
        }

        if (code === 10) {
            breaks.push("\n");
        }

        index += 1;
    }

    return breaks;
}

/**
 * Splits text into lines that keep their own break, so joining them gives
 * the text back. A break at the end adds no empty line, and an empty string
 * has no line.
 *
 * @example
 * splitLinesKeepingBreaks("a\nb\r\n") // ["a\n", "b\r\n"]
 */
export function splitLinesKeepingBreaks(text: string): string[] {
    const breaks = readLineBreaks(text);
    const lines = splitLineTexts(text).map(
        (line, index) => line + (breaks[index] ?? ""),
    );
    if (lines[lines.length - 1] === "") lines.pop();

    return lines;
}

/**
 * Joins rewritten lines with the original breaks between them.
 *
 * @example
 * joinLinesWithBreaks(["a", "b"], ["\n"]) // "a\nb"
 */
export function joinLinesWithBreaks(
    lines: readonly string[],
    breaks: readonly string[],
): string {
    let result = "";
    for (let index = 0; index < lines.length; index += 1) {
        result += lines[index] ?? "";
        result += breaks[index] ?? "";
    }

    return result;
}

/**
 * Removes the shared leading spaces and tabs of the non-empty lines.
 *
 * Blank lines do not affect the common indent and become empty. A line
 * keeps its original ending. When `keepUnindentedFirstLine` is true, a first
 * line with no indent is left as it is and does not set the common indent
 * to empty.
 */
export function removeCommonIndent(
    text: string,
    keepUnindentedFirstLine: boolean,
): string {
    const lines = splitLineTexts(text);
    const lineBreaks = readLineBreaks(text);
    const measured = lines.map((line, index) => ({
        line,
        index,
        indent: readLeadingIndent(line),
        blank: line.trim().length === 0,
    }));
    const candidates = measured.filter((entry) => {
        if (entry.blank) return false;
        if (
            keepUnindentedFirstLine &&
            entry.index === 0 &&
            entry.indent.length === 0
        ) {
            return false;
        }

        return true;
    });
    let common = candidates[0]?.indent ?? "";
    for (const entry of candidates) {
        while (!entry.indent.startsWith(common)) {
            common = common.slice(0, -1);
        }
    }

    const stripped = lines.map((line, index) => {
        if (line.trim().length === 0) return "";
        if (
            keepUnindentedFirstLine &&
            index === 0 &&
            !line.startsWith(common)
        ) {
            return line;
        }

        return line.slice(common.length);
    });

    return joinLinesWithBreaks(stripped, lineBreaks);
}

/** The leading spaces and tabs of one line. */
function readLeadingIndent(line: string): string {
    let end = 0;
    while (end < line.length) {
        const character = line.charAt(end);
        if (character !== " " && character !== "\t") break;
        end += 1;
    }

    return line.slice(0, end);
}
