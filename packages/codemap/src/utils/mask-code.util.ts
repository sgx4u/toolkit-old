/**
 * Blanks out the code in Markdown: fenced blocks, indented blocks outside lists
 * and inline code spans become spaces, so a search for links or headings never finds one that is only
 * quoted.
 */
export function maskCode(markdown: string): string {
    // A code span cannot cross a blank line.
    return maskIndented(maskFences(markdown)).replaceAll(
        /(?<!`)(`+)(?!`)(?:(?!\n[ \t]*\r?\n)[\s\S])*?(?<!`)\1(?!`)/gu,
        toSpaces,
    );
}

/** An opening or closing fence: its run of marks and what follows. */
const FENCE_LINE = /^[ \t>]*(`{3,}|~{3,})(.*?)\r?\n?$/u;

/** Blanks fenced code, closed by the same mark at least as long. */
function maskFences(markdown: string): string {
    let fence: string | undefined;
    return markdown
        .split(/(?<=\n)/u)
        .map((line) => {
            const [, run = "", rest = ""] = FENCE_LINE.exec(line) ?? [];
            if (fence === undefined) {
                if (run === "" || (run.startsWith("`") && rest.includes("`"))) {
                    return line;
                }
                fence = run;
            } else if (run.startsWith(fence) && rest.trim() === "") {
                fence = undefined;
            }
            return toSpaces(line);
        })
        .join("");
}

/** A list item or a footnote, whose indented lines below are its text. */
const LIST_LINE = /^ {0,3}(?:[-*+]|\d{1,9}[.)]|\[\^[^\]]*\]:)(?:\s|$)/u;

/**
 * Blanks code blocks made by indenting four spaces or a tab after a blank line
 * or a heading. Indented text under a list item is left, being part of it.
 */
function maskIndented(markdown: string): string {
    let canStart = true;
    let isList = false;
    let isCode = false;
    return markdown
        .split(/(?<=\n)/u)
        .map((line) => {
            if (line.trim() === "") {
                canStart = true;
                return line;
            }
            if (/^(?: {4}| {0,3}\t)/u.test(line) && !isList) {
                isCode ||= canStart;
                canStart = false;
                return isCode ? toSpaces(line) : line;
            }
            if (LIST_LINE.test(line)) {
                isList = true;
            } else if (canStart && !/^\s/u.test(line)) {
                isList = false;
            }
            isCode = false;
            canStart = /^ {0,3}#{1,6}\s/u.test(line);
            return line;
        })
        .join("");
}

/** Blanks HTML comments, which a page's reader never sees. */
export function maskComments(text: string): string {
    const parts: string[] = [];
    let position = 0;
    for (;;) {
        const open = text.indexOf("<!--", position);
        if (open === -1) {
            break;
        }
        const close = text.indexOf("-->", open + 4);
        if (close === -1) {
            // No `-->` follows, so no later `<!--` closes either.
            break;
        }
        parts.push(
            text.slice(position, open),
            toSpaces(text.slice(open, close + 3)),
        );
        position = close + 3;
    }
    parts.push(text.slice(position));
    return parts.join("");
}

function toSpaces(text: string): string {
    return text.replaceAll(/[^\r\n]/gu, (character) =>
        " ".repeat(character.length),
    );
}
