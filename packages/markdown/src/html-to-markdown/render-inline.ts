import type { HtmlNodeType } from "@sgx4u/html-toolkit";
import {
    boldMark,
    escapeText,
    italicMark,
    readInlinePieces,
    strikeMark,
    writeText,
    type InlinePieceType,
} from "./read-inline.js";
import type { RenderContextType } from "./render-context.js";

/** The marks in the order they are nested when they cover the same text. */
const marks: readonly (readonly [number, string])[] = [
    [strikeMark, "~~"],
    [boldMark, "**"],
    [italicMark, "*"],
];

const wordStartExpression = /^[^\s\p{P}\p{S}]/u;
const wordEndExpression = /[^\s\p{P}\p{S}]$/u;
const punctuationStartExpression = /^[\p{P}\p{S}]/u;
const punctuationEndExpression = /[\p{P}\p{S}]$/u;

/** One character, or one escape, that may move out of a mark. */
const movableStartExpression =
    /^(?:\\[!-/:-@[-`{-~]|\\(?=[\p{L}\p{N}])|!(?!\[)|[^\\`![<*~])/u;

/** The pieces of one block and what is known about them. */
type LineType = {
    pieces: InlinePieceType[];
    /** For each mark, the offset after the run that holds each piece. */
    markEnds: Map<number, number[]>;
    linkStarts: number[];
    linkEnds: number[];
    /** What a line break is written as. */
    lineBreak: string;
    isTildePaired: boolean;
};

/** A mark or a link to write around the pieces up to `end`. */
type WrapperType = { mark: number; delimiter: string; end: number };

/**
 * Writes nodes as paragraphs: one `br` is a hard break and two end the
 * paragraph.
 */
export function renderParagraphs(
    nodes: HtmlNodeType[],
    context: RenderContextType,
): string[] {
    const paragraphs: InlinePieceType[][] = [[]];
    let breaks: InlinePieceType[] = [];
    for (const piece of readInlinePieces(nodes, context)) {
        if (piece.kind === "break") {
            breaks.push(piece);
            continue;
        }
        if (breaks.length > 1) paragraphs.push([]);
        else if (breaks.length === 1) paragraphs.at(-1)!.push(breaks[0]!);
        paragraphs.at(-1)!.push(piece);
        breaks = [];
    }

    return paragraphs
        .map((pieces) => writePieces(pieces, "\\\n"))
        .filter((text) => text !== "")
        .map((text) =>
            text
                .split("\n")
                .map((line) => escapeLineStart(line.trim()))
                .join("\n"),
        );
}

/** Inline content on one line. */
export function renderLine(
    nodes: HtmlNodeType[],
    context: RenderContextType,
): string {
    return writePieces(readInlinePieces(nodes, context, true), " ").trim();
}

/** Inline content of a table cell, with `<br>` for each line break. */
export function renderCell(
    nodes: HtmlNodeType[],
    context: RenderContextType,
): string {
    return writePieces(readInlinePieces(nodes, context), "<br>")
        .trim()
        .replaceAll("|", "\\|");
}

/** Escapes a line that would read as a heading, quote, list, rule or table. */
function escapeLineStart(line: string): string {
    // One test for a `-` and one for the rest, which stays linear.
    const isDivider = line.includes("-") && /^[-:| ]+$/.test(line);

    return isDivider || /^(?:#{1,6}(?: |$)|>|[-+*](?: |$)|=+$)/.test(line)
        ? `\\${line}`
        : line.replace(/^(\d{1,9})([.)])(?= |$)/, "$1\\$2");
}

/** Writes pieces as Markdown. */
function writePieces(pieces: InlinePieceType[], lineBreak: string): string {
    const line: LineType = {
        pieces,
        markEnds: new Map(marks.map(([mark]) => [mark, []])),
        linkStarts: [],
        linkEnds: [],
        lineBreak,
        isTildePaired: false,
    };
    let tildes = 0;
    for (const [index, piece] of pieces.entries()) {
        if (piece.kind === "text" && tildes < 2) {
            tildes += piece.text.split("~", 3).length - 1;
        }
        const isSameLink = pieces[index - 1]?.link === piece.link;
        line.linkStarts[index] = isSameLink
            ? line.linkStarts[index - 1]!
            : index;
    }
    line.isTildePaired = tildes > 1;
    for (let index = pieces.length - 1; index >= 0; index -= 1) {
        const piece = pieces[index]!;
        const next = pieces[index + 1];
        line.linkEnds[index] =
            next?.link === piece.link ? line.linkEnds[index + 1]! : index + 1;
        for (const [mark] of marks) {
            const ends = line.markEnds.get(mark)!;
            ends[index] =
                next !== undefined && (next.marks & mark) !== 0
                    ? ends[index + 1]!
                    : index + 1;
        }
    }

    return writeRange({
        line,
        from: 0,
        to: pieces.length,
        open: 0,
        isInLink: false,
        before: "",
        after: "",
    });
}

/**
 * Writes the pieces from `from` to `to`, inside the marks `open`. `before` and
 * `after` are what stands around them.
 */
function writeRange({
    line,
    from,
    to,
    open,
    isInLink,
    before,
    after,
}: {
    line: LineType;
    from: number;
    to: number;
    open: number;
    isInLink: boolean;
    before: string;
    after: string;
}): string {
    const parts: string[] = [];
    // The end of what is written, which decides how the next part is read.
    let tail = before;
    let index = from;
    while (index < to) {
        const wrapper = findWrapper(line, index, to, open, isInLink);
        const end = wrapper?.end ?? index + 1;
        const right = end === to ? after : peek(line, end, to, open, isInLink);
        let part: string;
        if (wrapper === undefined) {
            part = writePiece(line, index, isInLink);
        } else if (wrapper.mark === 0) {
            const label = writeRange({
                line,
                from: index,
                to: end,
                open,
                isInLink: true,
                before: "[",
                after: "]",
            });
            part = `[${label}](${line.pieces[index]!.link!.target})`;
        } else {
            const { mark, delimiter } = wrapper;
            const inside = writeRange({
                line,
                from: index,
                to: end,
                open: open | mark,
                isInLink,
                before: `${tail}${delimiter}`,
                after: `${delimiter}${right}`,
            });
            const last = line.pieces[end - 1]!;
            // A `\` at the end of code does not escape the closing backtick.
            const isCodeEnd = last.kind === "code" && inside.endsWith("`");
            part =
                wrap(inside, delimiter, tail, right, isCodeEnd) ??
                // Without the mark, the inside stands next to other text.
                writeRange({
                    line,
                    from: index,
                    to: end,
                    open: open | mark,
                    isInLink,
                    before: tail,
                    after: right,
                });
        }
        const last = parts.length - 1;
        if (last >= 0) {
            const previous = line.pieces[index - 1]!;
            const piece = line.pieces[index]!;
            const isCodePair =
                previous.kind === "code" && piece.kind === "code";
            // Two plain code spans that touch are written as one.
            if (
                isCodePair &&
                /(?<!`)`$/.test(tail) &&
                /^`(?![` ])/.test(part)
            ) {
                parts[last] = parts[last]!.slice(0, -1);
                part = part.slice(1);
            } else if (
                isGlued(tail, part, {
                    reopened: previous.marks & piece.marks & ~open,
                    isAfterCode: previous.kind === "code",
                }) ||
                isReference(tail, part)
            ) {
                part = `<!---->${part}`;
            }
        }
        // `!` in front of a link would make it an image.
        if (part.startsWith("[") && parts[last]?.endsWith("!")) {
            parts[last] = `${parts[last].slice(0, -1)}\\!`;
        }
        // A literal `~` would join the marks of the struck text beside it.
        if (part.startsWith("~~") && /(?<!\\)~$/.test(tail)) {
            if (last >= 0) parts[last] = `${parts[last]!.slice(0, -1)}\\~`;
        } else if (/^~(?!~)/.test(part) && /(?<!\\)~~$/.test(tail)) {
            part = `\\${part}`;
        }
        parts.push(part);
        // Long enough for the longest character reference.
        tail = `${tail}${part}`.slice(-40);
        index = end;
    }

    return parts.join("");
}

/**
 * Whether two code spans, or a mark in `reopened` that closes and opens again,
 * would be read as one run at the seam of `tail` and `part`. An empty comment,
 * which shows nothing, keeps them apart.
 */
function isGlued(
    tail: string,
    part: string,
    { reopened, isAfterCode }: { reopened: number; isAfterCode: boolean },
): boolean {
    const first = part.charAt(0);
    if (!tail.endsWith(first)) return false;
    // In code, a `\` before the closing backtick is text.
    if (first === "`") return isAfterCode || tail.at(-2) !== "\\";

    return reopened !== 0 && /[*~]/.test(first) && tail.at(-2) !== "\\";
}

/**
 * Whether `tail` and `part` would together spell a character reference, such
 * as `&copy;`, which neither of them holds alone.
 */
function isReference(tail: string, part: string): boolean {
    const start = /(?<!\\)&#?[a-z\d]{0,32}$/i.exec(tail)?.[0];
    const end = /^#?[a-z\d]{0,32};/i.exec(part)?.[0];

    return (
        start !== undefined &&
        end !== undefined &&
        /^&#?[a-z\d]+;$/i.test(`${start}${end}`)
    );
}

/** The link or mark that starts at `index` and reaches furthest. */
function findWrapper(
    line: LineType,
    index: number,
    to: number,
    open: number,
    isInLink: boolean,
): WrapperType | undefined {
    const piece = line.pieces[index]!;
    let found: WrapperType | undefined =
        piece.link === undefined || isInLink
            ? undefined
            : {
                  mark: 0,
                  delimiter: "[",
                  end: Math.min(line.linkEnds[index]!, to),
              };
    for (const [mark, delimiter] of marks) {
        if ((piece.marks & ~open & mark) === 0) continue;
        let end = Math.min(line.markEnds.get(mark)![index]!, to);
        // A mark cannot end inside a link that it does not start in.
        const next = line.pieces[end];
        if (
            !isInLink &&
            next?.link !== undefined &&
            next.link !== piece.link &&
            line.pieces[end - 1]!.link === next.link
        ) {
            end = line.linkStarts[end]!;
            while (end > index && isGap(line.pieces[end - 1])) end -= 1;
            if (end === index) continue;
        }
        if (found === undefined || end > found.end) {
            found = { mark, delimiter, end };
        }
    }

    return found;
}

/** How the Markdown at `index` starts, as far as a mark before it cares. */
function peek(
    line: LineType,
    index: number,
    to: number,
    open: number,
    isInLink: boolean,
): string {
    const piece = line.pieces[index]!;
    if (piece.link !== undefined && !isInLink) return "[";
    let start = "";
    for (const [mark, delimiter] of marks) {
        if ((piece.marks & ~open & mark) !== 0) start += delimiter;
    }
    const isWrapped = findWrapper(line, index, to, open, isInLink);

    return isWrapped === undefined && start !== ""
        ? start
        : `${start}${writePiece(line, index, isInLink).slice(0, 2)}`;
}

/** Writes one piece without its marks and link. */
function writePiece(line: LineType, index: number, isInLink: boolean): string {
    const { kind, text } = line.pieces[index]!;
    if (kind === "break") return line.lineBreak;
    if (kind === "image") return text;
    // A `]` in the code of a label can turn the line into a link definition.
    const isDefinition = isInLink && /\]:|\]$/.test(text);
    if (kind === "code" && !isDefinition) return writeCode(text);
    if (kind === "space") return " ";
    // What stands around the text decides what has to be escaped.
    const piece = line.pieces[index]!;
    const before = isSpaceBeside(piece, line.pieces[index - 1]) ? " " : "";
    const after = isSpaceBeside(piece, line.pieces[index + 1]) ? " " : "";
    const write = isInLink ? escapeText : writeText;
    const escaped = write(`${before}${text}${after}`, line.isTildePaired);

    return escaped.slice(before.length, escaped.length - after.length);
}

/** Whether a piece is a space or a line break. */
function isGap(piece: InlinePieceType | undefined): boolean {
    return piece?.kind === "space" || piece?.kind === "break";
}

/** Whether a space, with no mark between, stands beside a piece. */
function isSpaceBeside(
    piece: InlinePieceType,
    other: InlinePieceType | undefined,
): boolean {
    return other?.kind === "space" && other.marks === piece.marks;
}

/** Writes a code span whose fence is not in the code. */
function writeCode(code: string): string {
    const runs = new Set(code.match(/`+/g) ?? []);
    let fence = "`";
    while (runs.has(fence)) fence += "`";
    const gap = code.startsWith("`") || code.endsWith("`") ? " " : "";

    return `${fence}${gap}${code}${gap}${fence}`;
}

/**
 * Puts a mark around text, between what comes before and after it. Spaces at
 * the ends stay outside. So does punctuation that would stop the mark from
 * opening or closing next to a letter, as in `**Note:**text`; where Markdown
 * syntax stands there, the result is `undefined` and the mark is left out.
 */
function wrap(
    text: string,
    mark: string,
    before: string,
    after: string,
    isCodeEnd: boolean,
): string | undefined {
    let inside = text.trim();
    if (inside === "") return text;
    let start = text.slice(0, text.length - text.trimStart().length);
    let end = text.slice(text.trimEnd().length);
    // `~~~` would not strike anything through.
    if (mark === "~~") {
        inside = inside.replace(/^~/, "\\~").replace(/(?<!\\)~$/, "\\~");
    }

    // Marks of the same character beside these make one run with them, so
    // what matters is the character on the far side of the run.
    const previous = before.slice(0, findRunStart(before, mark[0]!));
    const following = after.replace(mark === "~~" ? /^~+/ : /^\*+/, "");
    if (start === "" && wordEndExpression.test(previous)) {
        const marked = /^(?:\*|~~)*/.exec(inside)![0];
        const rest = inside.slice(marked.length);
        // Another mark between the letter and the text is punctuation too.
        if (hasOtherMark(marked, mark)) return undefined;
        if (punctuationStartExpression.test(rest)) {
            const moved = movableStartExpression.exec(rest)?.[0];
            if (marked !== "" || moved === undefined) return undefined;
            // A literal backslash would escape the mark.
            start = moved === "\\" ? "\\\\" : moved;
            inside = inside.slice(moved.length);
        }
    }
    if (end === "" && wordStartExpression.test(following)) {
        const isEscaped =
            !isCodeEnd &&
            findRunStart(inside.slice(0, -1), "\\") % 2 !==
                (inside.length - 1) % 2;
        const marked = isEscaped ? "" : readEndMarks(inside);
        const rest = inside.slice(0, inside.length - marked.length);
        if (hasOtherMark(marked, mark)) return undefined;
        if (punctuationEndExpression.test(rest)) {
            const moved = isEscaped
                ? inside.slice(-2)
                : /[^)`>\]*~]$/u.exec(rest)?.[0];
            if (marked !== "" || moved === undefined) return undefined;
            end = moved;
            inside = inside.slice(0, -moved.length);
        }
    }

    // A hard break left at an edge would escape the mark or stop it.
    while (inside.startsWith("\\\n")) {
        start += "\\\n";
        inside = inside.slice(2);
    }
    while (inside.endsWith("\\\n")) {
        end = `\\\n${end}`;
        inside = inside.slice(0, -2);
    }

    const core = inside.trim();
    if (core === "") return `${start}${inside}${end}`;
    start += inside.slice(0, inside.length - inside.trimStart().length);
    end = inside.slice(inside.trimEnd().length) + end;

    return `${start}${mark}${core}${mark}${end}`;
}

/** Whether `marked` holds a mark of another character than `mark`. */
function hasOtherMark(marked: string, mark: string): boolean {
    return marked.replaceAll(mark.charAt(0), "") !== "";
}

/**
 * Where the run of `character` that ends `text` starts, without one that a
 * backslash escapes. A loop, since a regular expression is quadratic here.
 */
function findRunStart(text: string, character: string): number {
    let start = text.length;
    while (start > 0 && text.charAt(start - 1) === character) start -= 1;
    const isEscaped = character !== "\\" && text.charAt(start - 1) === "\\";

    return isEscaped && start < text.length ? start + 1 : start;
}

/** The `*` and `~~` marks that end `text`. */
function readEndMarks(text: string): string {
    let start = text.length;
    for (;;) {
        if (text.charAt(start - 1) === "*") start -= 1;
        else if (text.slice(start - 2, start) === "~~") start -= 2;
        else return text.slice(start);
    }
}
