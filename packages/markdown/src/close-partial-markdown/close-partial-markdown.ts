import { ruleExpression } from "../utils/markdown-block.util.js";
import { splitLinesKeepingBreaks } from "../utils/lines.util.js";

/**
 * A line that opens a fence, perhaps in a quote or after a list marker. The
 * groups are the quote marks, the indent with any list marker, the fence and
 * the info string.
 */
const fenceExpression =
    /^((?:[ \t]{0,3}>)*)([ \t]*(?:(?:[-*+]|\d{1,9}[.)])[ \t]+)?)(`{3,}|~{3,})(.*)$/;

const quoteExpression = /^(?:[ \t]{0,3}>)*/;
/** A list item: its indent, its marker and the spaces after it. */
const listExpression = /^([ \t]*)([-*+]|\d{1,9}[.)])(?=[ \t]|$)([ \t]*)/;

/** A line that starts an HTML comment, or a block whose content is not Markdown. */
const rawStartExpression =
    /^[ \t]*(?:(?:[-*+]|\d{1,9}[.)])[ \t]+)?<(!--|(?:pre|script|style|textarea)(?=[\s>]|$))/i;
const commentEndExpression = /-->/;
const rawEndExpression = /<\/(?:pre|script|style|textarea)>/i;

/** One line of link definitions, whose address and title are not markup. */
const definitionExpression =
    /(?:[ \t]{0,3}>)*[ \t]*(?:(?:[-*+]|\d{1,9}[.)])[ \t]+)?\[(?!\^)(?:\\.|[^\\[\]\r\n])+\]:[ \t]*(?:<[^<>\r\n]*>?|[^\s<]\S*)?(?:[ \t]+(?:"[^"\r\n]*"?|'[^'\r\n]*'?|\([^()\r\n]*\)?))?[ \t]*(?:\r\n?|\n|$)/y;

/** The markers a block starts with, which are not inline markup. */
const blockStartExpression =
    /^(?:[ \t]{0,3}>)*[ \t]*(?:(?:[-*+]|\d{1,9}[.)])(?:[ \t]+|$)(?:\[[ xX]\][ \t]+)?|#{1,6}(?:[ \t]+|$))?/;

/** A bare address, an angle bracket one or a tag, whose `_` and `*` are text. */
const addressExpression =
    /<[a-z][a-z\d+.-]*:[^\s<>]*>|<\/?[a-z][a-z\d-]*(?=[\s/>])[^<>]*>|https?:\/\/[^\s<>[\]`]*[^\s<>[\]`*_~.,:;!?'"]|<[\w.!#$%&'*+/=?^`{|}~-]+@[a-z\d-]+(?:\.[a-z\d-]+)*>/iy;

const spaceExpression = /^\s?$/u;
const punctuationExpression = /^[\p{P}\p{S}]$/u;
const wordExpression = /^[\p{L}\p{N}]$/u;

/** An emphasis or strikethrough mark that is still open. */
type MarkType = {
    marker: string;
    /** Markers that are not closed yet. */
    left: number;
    /** Offset of the run. */
    start: number;
    /** Offset after the run. */
    end: number;
};

/** What one read of the inline markup of a block found. */
type InlineStateType = {
    marks: MarkType[];
    /** How many of the open marks use each marker. */
    counts: Map<string, number>;
    /** Offsets of the `[` and `![` that are not closed. */
    brackets: { start: number; marks: number }[];
    /** Offsets of the characters to remove. */
    removed: Set<number>;
    /** Where the text is cut off. */
    end: number;
    /** What closes an open code span. */
    code: string;
    /** The label an unfinished link is reduced to stays before this. */
    tail: number;
};

/**
 * Closes the Markdown that a text cut off in the middle leaves open, so a
 * reply can be shown while it streams.
 *
 * An open code fence is closed, and a closing fence that is half written is
 * completed. In the last paragraph, list item, heading or table cell, open
 * bold, italic, strikethrough and code get their closing marks, a mark with
 * nothing after it yet is removed, a link whose address is not finished keeps
 * only its label, and an unfinished image is removed. Markers in code, HTML
 * comments and tags, `pre`, `script`, `style` and `textarea` blocks, link
 * definitions and addresses are left alone, and so are `snake_case`, `2 * 3`,
 * `*.ts`, a path with marks such as `src/**\/*.ts` or `pages/_app.tsx`, and a
 * single `~`. A byte order mark stays at the start. Markdown with every mark
 * paired comes back as it is. A mark with
 * no partner is read as one still being written, so a finished text whose last
 * block holds a literal one, such as `a [ b` or `f(*args)`, changes too.
 * Nothing throws.
 *
 * @example
 * closePartialMarkdown("This is **bol") // "This is **bol**"
 * closePartialMarkdown("Run `npm te") // "Run `npm te`"
 * closePartialMarkdown("```js\nconst a") // "```js\nconst a\n```"
 * closePartialMarkdown("See [the docs](https://exa") // "See the docs"
 * closePartialMarkdown("snake_case and 2 * 3") // "snake_case and 2 * 3"
 * @see {@link extractCodeBlocks} Reads the code of a reply that was cut off.
 * @see {@link stripMarkdown} Returns the plain text of a Markdown document.
 */
export function closePartialMarkdown(text: string): string {
    const mark = text.startsWith("\uFEFF") ? "\uFEFF" : "";

    return `${mark}${closeText(text.slice(mark.length))}`;
}

/** The text without a byte order mark, with its open Markdown closed. */
function closeText(text: string): string {
    const lines = splitLinesKeepingBreaks(text);
    let offset = 0;
    let blockStart = 0;
    let fence: { quote: string; indent: number; marker: string } | undefined;
    let raw: { end: RegExp; quotes: number } | undefined;
    /** Where the content of each open list item starts. */
    let items: number[] = [];
    let quotes = 0;
    let isFresh = true;
    let isCode = false;
    let isEnded = false;

    for (const written of lines) {
        const line = written.replace(/[\r\n]+$/, "");
        const lineStart = offset;
        offset += written.length;
        const quote = quoteExpression.exec(line)![0];
        const depth = countQuotes(quote);
        if (fence !== undefined) {
            if (depth >= countQuotes(fence.quote)) {
                if (isClosingFence(line.slice(quote.length), fence)) {
                    fence = undefined;
                    blockStart = offset;
                    isFresh = true;
                }
                continue;
            }
            fence = undefined;
            blockStart = lineStart;
        }
        if (raw !== undefined && depth >= raw.quotes) {
            if (raw.end.test(line)) {
                raw = undefined;
                blockStart = offset;
                isFresh = true;
            }
            continue;
        }
        raw = undefined;

        // What follows the quote marks and the one space after them.
        const content = line.slice(quote.length).replace(depth ? /^ / : "", "");
        if (depth !== quotes) items = [];
        const item = listExpression.exec(content);
        const width = measureIndent(content);
        if (content.trim() !== "" && (isFresh || item !== null)) {
            while (items.length > 0 && width < items.at(-1)!) items.pop();
        }
        const isIndented: boolean =
            content.trim() !== "" &&
            (isFresh || isCode || isEnded) &&
            width >= (items.at(-1) ?? 0) + 4;
        const opening = isIndented ? null : fenceExpression.exec(line);
        if (opening !== null && !isBacktickInfo(opening[3]!, opening[4]!)) {
            const [, marks = "", indent = "", marker = ""] = opening;
            fence = { quote: marks, indent: indent.length, marker };
            if (item !== null) items.push(indent.length);
            quotes = depth;
            isFresh = true;
            isCode = false;
            continue;
        }
        if (content.trim() === "") {
            blockStart = offset;
            isFresh = true;
            quotes = depth;
            continue;
        }

        const start = isIndented ? null : rawStartExpression.exec(content);
        if (start !== null) {
            const end =
                start[1] === "!--" ? commentEndExpression : rawEndExpression;
            if (!end.test(line)) raw = { end, quotes: depth };
            quotes = depth;
            isCode = false;
            isFresh = true;
            blockStart = offset;
            continue;
        }

        // Five spaces after a marker start indented code in the item.
        const isItemCode: boolean = !isIndented && (item?.[3]!.length ?? 0) > 4;
        if (!isIndented && item !== null) {
            const space = isItemCode ? 1 : item[3]!.length || 1;
            items.push(width + item[2]!.length + space);
        }
        const isHeading = /^ {0,3}#{1,6}(?:\s|$)/.test(line);
        const isRow = line.trimStart().startsWith("|");
        const isStart =
            item !== null ||
            isHeading ||
            isRow ||
            depth !== quotes ||
            (isCode && !isIndented);
        if (isStart || isEnded) blockStart = lineStart;
        // Nothing carries on from a heading or a table row to the next line.
        isEnded = isHeading || isRow || ruleExpression.test(line);
        isCode = isIndented || isItemCode;
        quotes = depth;
        isFresh = false;
    }

    if (fence !== undefined) return closeFence(text, fence);
    // Unfinished raw HTML and a last line of indented code are left as they are.
    if (raw !== undefined || isCode || blockStart >= text.length) return text;

    return text.slice(0, blockStart) + closeInline(text.slice(blockStart));
}

/** How many columns of spaces and tabs a line starts with. */
function measureIndent(line: string): number {
    let width = 0;
    for (const character of line) {
        if (character === " ") width += 1;
        else if (character === "\t") width += 4 - (width % 4);
        else break;
    }

    return width;
}

/** How many quote marks a line starts with. */
function countQuotes(quote: string): number {
    return quote.split(">").length - 1;
}

/** Whether a backtick fence has a backtick after it, which makes it code. */
function isBacktickInfo(marker: string, info: string): boolean {
    return marker.startsWith("`") && info.includes("`");
}

/** Whether `line` closes the fence, without its quote marks. */
function isClosingFence(
    line: string,
    { indent, marker }: { indent: number; marker: string },
): boolean {
    const content = line.trim();

    return (
        line.length - line.trimStart().length <= indent + 3 &&
        content.startsWith(marker) &&
        content === marker.charAt(0).repeat(content.length)
    );
}

/** The text with the closing line of its open fence. */
function closeFence(
    text: string,
    {
        quote,
        indent,
        marker,
    }: { quote: string; indent: number; marker: string },
): string {
    const lastBreak = Math.max(text.lastIndexOf("\n"), text.lastIndexOf("\r"));
    const last = text.slice(lastBreak + 1);
    const content = last.slice(quoteExpression.exec(last)![0].length).trim();
    // A closing fence that is half written is not part of the code.
    const isHalf =
        lastBreak !== -1 &&
        content !== "" &&
        content.length < marker.length &&
        content === marker.charAt(0).repeat(content.length);
    const body = isHalf ? text.slice(0, lastBreak + 1) : text;
    const gap = /[\r\n]$/.test(body) ? "" : "\n";

    return `${body}${gap}${quote}${" ".repeat(indent)}${marker}`;
}

/** The last block with its inline markup closed. */
function closeInline(block: string): string {
    const start = blockStartExpression.exec(block)![0].length;
    const from = block.trimStart().startsWith("|")
        ? Math.max(start, findLastCell(block))
        : Math.max(start, findDefinitionsEnd(block));
    if (ruleExpression.test(block.trimEnd())) return block;

    const state = readInline(block, from);
    dropBrackets(block, state);
    dropLoneBackslash(block, state);
    dropEmptyMarks(block, state);
    const open = state.marks.filter((mark) => mark.start < state.end);
    const closers =
        state.code +
        open
            .reverse()
            .map((mark) => mark.marker.repeat(mark.left))
            .join("");
    if (
        closers === "" &&
        state.removed.size === 0 &&
        state.end >= block.length
    ) {
        return block;
    }

    let body = "";
    let copied = 0;
    for (const index of [...state.removed].sort((a, b) => a - b)) {
        if (index >= state.end) break;
        body += block.slice(copied, index);
        copied = index + 1;
    }
    body += block.slice(copied, state.end);
    if (closers === "") return body;
    // A closing mark after a space would not close.
    const content = body.trimEnd();

    return `${content}${closers}${body.slice(content.length)}`;
}

/** Offset after the link definitions that the block starts with. */
function findDefinitionsEnd(block: string): number {
    let end = 0;
    definitionExpression.lastIndex = 0;
    while (end < block.length && definitionExpression.test(block)) {
        end = definitionExpression.lastIndex;
    }

    return end;
}

/** Offset after the last `|` of a table row that no `\` escapes. */
function findLastCell(block: string): number {
    let index = block.lastIndexOf("|");
    while (index > 0 && block.charAt(index - 1) === "\\") {
        index = block.lastIndexOf("|", index - 1);
    }

    return index + 1;
}

/** Reads the block once and collects what is open. */
function readInline(block: string, from: number): InlineStateType {
    const state: InlineStateType = {
        marks: [],
        counts: new Map(),
        brackets: [],
        removed: new Set(),
        end: block.length,
        code: "",
        tail: block.length,
    };
    const lastRuns = findLastBacktickRuns(block);
    let index = from;
    while (index < state.end) {
        const character = block.charAt(index);
        addressExpression.lastIndex = index;
        const address =
            character === "<" || character === "h"
                ? addressExpression.exec(block)?.[0]
                : undefined;
        if (block.startsWith("<!--", index)) {
            const close = block.indexOf("-->", index + 4);
            index = close === -1 ? block.length : close + 3;
        } else if (address !== undefined) index += address.length;
        else if (character === "\\") index += 2;
        else if (character === "`") {
            index = readCode(block, index, lastRuns, state);
        } else if (character === "[" || block.startsWith("![", index)) {
            state.brackets.push({ start: index, marks: state.marks.length });
            index += character === "!" ? 2 : 1;
        } else if (character === "]")
            index = readBracketEnd(block, index, state);
        else if (character === "*" || character === "_" || character === "~") {
            index = readMark(block, index, state);
        } else index += 1;
    }

    return state;
}

/** Where the last run of backticks of each length starts. */
function findLastBacktickRuns(block: string): Map<number, number> {
    const last = new Map<number, number>();
    for (const { 0: run, index } of block.matchAll(/`+/g)) {
        last.set(run.length, index);
    }

    return last;
}

/** Moves past a code span, and notes how to close one that is open. */
function readCode(
    block: string,
    index: number,
    lastRuns: ReadonlyMap<number, number>,
    state: InlineStateType,
): number {
    let start = index;
    while (block.charAt(start) === "`") start += 1;
    const length = start - index;
    if ((lastRuns.get(length) ?? 0) > index) {
        let close = block.indexOf("`", start);
        while (close !== -1) {
            let end = close;
            while (block.charAt(end) === "`") end += 1;
            if (end - close === length) return end;
            close = block.indexOf("`", end);
        }
    }

    const content = block.slice(start).trimEnd();
    if (content === "") {
        state.end = index;
        return block.length;
    }
    let written = 0;
    while (content.charAt(content.length - 1 - written) === "`") written += 1;
    state.code = "`".repeat(written < length ? length - written : length);
    if (written > length) state.code = ` ${state.code}`;

    return block.length;
}

/** Reads a `]` and the address after it, which may not be finished. */
function readBracketEnd(
    block: string,
    index: number,
    state: InlineStateType,
): number {
    const bracket = state.brackets.pop();
    if (bracket === undefined) return index + 1;
    // A mark that is open inside a label cannot close outside it.
    const next = block.charAt(index + 1);
    if (next !== "(" && next !== "[") {
        dropMarks(state, bracket.marks);
        return index + 1;
    }
    const end = findAddressEnd(block, index + 1);
    if (end !== undefined) {
        dropMarks(state, bracket.marks);
        return end;
    }

    if (block.charAt(bracket.start) === "!") state.end = bracket.start;
    else {
        state.removed.add(bracket.start);
        state.end = index;
    }

    return block.length;
}

/**
 * Offset after the `(...)` or `[...]` at `open`, or `undefined` when the text
 * ends before it does.
 */
function findAddressEnd(block: string, open: number): number | undefined {
    const isLabel = block.charAt(open) === "[";
    let depth = 0;
    let quote = "";
    for (let index = open; index < block.length; index += 1) {
        const character = block.charAt(index);
        if (character === "\\") index += 1;
        else if (quote !== "") {
            if (character === quote) quote = "";
        } else if (isLabel) {
            if (character === "]") return index + 1;
        } else if (
            (character === '"' || character === "'") &&
            /\s/.test(block.charAt(index - 1))
        ) {
            quote = character;
        } else if (character === "(") depth += 1;
        else if (character === ")") {
            depth -= 1;
            if (depth === 0) return index + 1;
        }
    }

    return undefined;
}

/** Removes the open marks after the first `count`. */
function dropMarks(state: InlineStateType, count: number): void {
    while (state.marks.length > count) {
        const mark = state.marks.pop()!;
        state.counts.set(mark.marker, state.counts.get(mark.marker)! - 1);
    }
}

/** Reads a run of `*`, `_` or `~`: it closes open marks or opens one. */
function readMark(
    block: string,
    index: number,
    state: InlineStateType,
): number {
    const marker = block.charAt(index);
    let end = index;
    while (block.charAt(end) === marker) end += 1;
    const before = index === 0 ? "" : block.charAt(index - 1);
    const after = block.charAt(end);
    const isAtEnd = block.slice(end, end + 64).trim() === "";
    const length = end - index;
    if (marker === "~" && (length > 2 || (length === 1 && !isAtEnd))) {
        return end;
    }
    // Between two parts of a path, as in `src/**/*.ts`, it closes nothing.
    const isAfterSlash = before === "/";
    if (
        isAfterSlash &&
        /^(?:\/|\.[\p{L}\p{N}{])/u.test(block.slice(end, end + 2))
    ) {
        return end;
    }

    let left = length;
    if (canClose(marker, before, after)) {
        while (left > 0 && (state.counts.get(marker) ?? 0) > 0) {
            const mark = state.marks.at(-1)!;
            if (mark.marker !== marker) {
                dropMarks(state, state.marks.length - 1);
                continue;
            }
            const used = Math.min(mark.left, left);
            mark.left -= used;
            left -= used;
            if (mark.left === 0) dropMarks(state, state.marks.length - 1);
        }
    }
    if (left === 0 || (marker === "~" && length === 1)) return end;
    if (
        left === length &&
        isPathRun(block.slice(index, end), before, block.slice(end, end + 64))
    ) {
        // The `_` of `*_test.go` belongs to the same file name.
        while (block.charAt(end) === "_") end += 1;
        return end;
    }

    if (canOpen(marker, before, after, left)) {
        state.marks.push({ marker, left, start: end - left, end });
        state.counts.set(marker, (state.counts.get(marker) ?? 0) + 1);
    } else if (isAtEnd && left === length && isOpeningPlace(before)) {
        // A mark with nothing after it yet.
        state.end = index;
        return block.length;
    }

    return end;
}

/**
 * Whether a run that closes nothing is part of a path, a file pattern or an
 * address, as in `src/*`, `**\/*.ts`, `file.*` or `_a@example.com`, and so
 * opens nothing. `rest` is the text after the run.
 */
function isPathRun(run: string, before: string, rest: string): boolean {
    if (/^[\w.+-]*@[a-z\d-]+\.[a-z]/i.test(rest)) return true;
    const after = rest.charAt(0);
    const isNameAfter = !/^(?:$|[\s/._*-])/.test(after);
    // A name after `/`, `#` or `=` is part of it, as in `pages/_app.tsx`,
    // but `and/**or` is bold.
    if (/[/#=]/.test(before)) return !isNameAfter || /^(?:\*|__?)$/.test(run);
    if (before === ".") return !isNameAfter;

    return after === "/" && !wordExpression.test(before);
}

/** Whether a run can end emphasis, as CommonMark decides it. */
function canClose(marker: string, before: string, after: string): boolean {
    if (spaceExpression.test(before)) return false;
    const isFlanking =
        !punctuationExpression.test(before) ||
        spaceExpression.test(after) ||
        punctuationExpression.test(after);

    return isFlanking && !(marker === "_" && wordExpression.test(after));
}

/**
 * Whether a run can start emphasis. A `*` between two digits, a single one
 * between two letters, and a single one before `.` or `/` are read as text,
 * as in `2**10`, `a*b` and `*.ts`.
 */
function canOpen(
    marker: string,
    before: string,
    after: string,
    length: number,
): boolean {
    if (spaceExpression.test(after)) return false;
    if (punctuationExpression.test(after) && !isOpeningPlace(before)) {
        return false;
    }
    if (marker === "_") return !wordExpression.test(before);
    // A lone mark before a closing bracket, as in `(*)`, is text.
    if (length === 1 && /[)\]}]/.test(after)) return false;
    if (marker !== "*") return true;
    if (/\d/.test(before) && /\d/.test(after)) return false;
    if (length > 1) return true;

    return !(
        after === "." ||
        after === "/" ||
        (wordExpression.test(before) && wordExpression.test(after))
    );
}

/** Whether a mark can start after `before`. */
function isOpeningPlace(before: string): boolean {
    return spaceExpression.test(before) || punctuationExpression.test(before);
}

/**
 * Removes each `[` that nothing closes. An image is cut off, and a `[` after
 * a letter or a digit, as in `list[0`, stays.
 */
function dropBrackets(block: string, state: InlineStateType): void {
    for (const { start } of state.brackets) {
        if (start >= state.end) break;
        if (block.charAt(start) === "!") {
            state.end = start;
            break;
        }
        if (!/[a-z\d_]/i.test(block.charAt(start - 1))) {
            state.removed.add(start);
        }
    }
}

/**
 * Removes a backslash that the text ends with, outside code, when a mark is
 * closed after it, since it would escape that mark.
 */
function dropLoneBackslash(block: string, state: InlineStateType): void {
    if (state.code !== "" || state.marks.length === 0) return;
    const end = block.trimEnd().length;
    let start = end;
    while (block.charAt(start - 1) === "\\") start -= 1;
    if ((end - start) % 2 === 1) state.removed.add(end - 1);
}

/** Cuts off the open marks that have no text after them. */
function dropEmptyMarks(block: string, state: InlineStateType): void {
    let end = state.end;
    const marks = state.marks.filter((mark) => mark.start < end);
    let index = end;
    while (marks.length > 0) {
        while (
            index > 0 &&
            (state.removed.has(index - 1) || /\s/.test(block.charAt(index - 1)))
        ) {
            index -= 1;
        }
        const mark = marks.at(-1)!;
        if (mark.end < index || state.code !== "") break;
        marks.pop();
        index = mark.start;
        end = mark.start;
    }
    state.end = end;
}
