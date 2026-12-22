import { splitLineTexts } from "../utils/lines.util.js";

/**
 * Joins wrapped lines back into paragraphs.
 *
 * A newline between words becomes a space. `\n`, `\r\n`, and `\r` all
 * count. A blank line, including a line that is only spaces or tabs, stays
 * a paragraph break, and any run of them becomes one blank line. Each line
 * loses its leading and trailing spaces and tabs. Lists, headings and hard
 * breaks are not known, so their lines are joined too. Nothing throws and
 * no input is mutated.
 *
 * @example
 * unwrapText("hello\nworld") // "hello world"
 * unwrapText("hello\n\nworld") // "hello\n\nworld"
 * unwrapText("hello\n \nworld") // "hello\n\nworld"
 * @see {@link wrapText} Wraps text onto lines of a given width.
 * @see {@link splitLines} Splits text on the same line breaks.
 */
export function unwrapText(text: string): string {
    const lines = splitLineTexts(text).map((line) =>
        isOnlySpacesOrTabs(line) ? "" : trimBlanks(line),
    );
    const paragraphs: string[] = [];
    let current: string[] = [];
    for (const line of lines) {
        if (line.length === 0) {
            if (current.length > 0) {
                paragraphs.push(current.join(" "));
                current = [];
            }

            continue;
        }

        current.push(line);
    }

    if (current.length > 0) paragraphs.push(current.join(" "));

    return paragraphs.join("\n\n");
}

/** Removes spaces and tabs from both ends of one line. */
function trimBlanks(line: string): string {
    let start = 0;
    let end = line.length;
    while (start < end && isBlank(line.charAt(start))) start += 1;
    while (end > start && isBlank(line.charAt(end - 1))) end -= 1;

    return line.slice(start, end);
}

/** Whether `line` is only spaces or tabs, including the empty line. */
function isOnlySpacesOrTabs(line: string): boolean {
    for (let index = 0; index < line.length; index += 1) {
        if (!isBlank(line.charAt(index))) return false;
    }

    return true;
}

/** Whether `character` is a space or a tab. */
function isBlank(character: string): boolean {
    return character === " " || character === "\t";
}
