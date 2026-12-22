/**
 * Escapes ASCII punctuation so CommonMark renders the text literally.
 *
 * Each of `` !"#$%&'()*+,-./:;<=>?@[\]^_`{|}~ `` is prefixed with a
 * backslash. Letters, digits and whitespace are copied, except that a line
 * whose leading spaces and tabs reach 4 columns (a tab counts to the next
 * multiple of 4) would become an indented code block, so its first leading
 * space is written as `&#32;` or its first leading tab as `&#9;`. Every
 * line is checked. Nothing throws and no input is mutated.
 *
 * @example
 * escapeMarkdown("*hi*") // "\\*hi\\*"
 * escapeMarkdown("a_b") // "a\\_b"
 * escapeMarkdown("    code") // "&#32;   code"
 * @see {@link escapeHtml} Escapes HTML markup characters.
 * @see {@link escapeCsv} Quotes a CSV field.
 * @see {@link escapeRegExp} Escapes text for a regular expression.
 * @see {@link stripMarkdown} Returns the plain text of a Markdown document.
 */
export function escapeMarkdown(text: string): string {
    let escaped = "";
    for (const character of text) {
        const codePoint = character.codePointAt(0) as number;
        if (isMarkdownPunctuation(codePoint)) {
            escaped += `\\${character}`;
            continue;
        }

        escaped += character;
    }

    return escapeCodeIndents(escaped);
}

/** Rewrites a leading indent that would become a code block. */
function escapeCodeIndents(text: string): string {
    let result = "";
    let index = 0;
    while (index < text.length) {
        const atLineStart =
            index === 0 ||
            text.charAt(index - 1) === "\n" ||
            text.charAt(index - 1) === "\r";
        if (!atLineStart) {
            result += text.charAt(index);
            index += 1;
            continue;
        }

        let indentEnd = index;
        while (
            indentEnd < text.length &&
            (text.charAt(indentEnd) === " " || text.charAt(indentEnd) === "\t")
        ) {
            indentEnd += 1;
        }

        const indent = text.slice(index, indentEnd);
        if (indent.length > 0 && reachesCodeIndent(indent)) {
            result += `${indent.startsWith("\t") ? "&#9;" : "&#32;"}${indent.slice(1)}`;
            index = indentEnd;
            continue;
        }

        result += indent;
        index = indentEnd;
        if (index < text.length) {
            result += text.charAt(index);
            index += 1;
        }
    }

    return result;
}

/** Whether the leading whitespace spans 4 or more columns. */
function reachesCodeIndent(indent: string): boolean {
    let column = 0;
    for (const character of indent) {
        column += character === "\t" ? 4 - (column % 4) : 1;
        if (column >= 4) return true;
    }

    return false;
}

/** Whether `codePoint` is ASCII punctuation CommonMark can treat as markup. */
function isMarkdownPunctuation(codePoint: number): boolean {
    return (
        (codePoint >= 0x21 && codePoint <= 0x2f) ||
        (codePoint >= 0x3a && codePoint <= 0x40) ||
        (codePoint >= 0x5b && codePoint <= 0x60) ||
        (codePoint >= 0x7b && codePoint <= 0x7e)
    );
}
