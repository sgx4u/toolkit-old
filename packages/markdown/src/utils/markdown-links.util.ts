import { unescapeHtmlEntities } from "@sgx4u/html-toolkit";
import { splitLinesKeepingBreaks } from "./lines.util.js";
import { isAsciiPunctuation } from "./markdown-block.util.js";
import {
    readMarkdownBlocks,
    type MarkdownSegmentType,
} from "./markdown-blocks.util.js";
import type { MarkdownLinkType } from "../extract-markdown-links/extract-markdown-links.type.js";

/** The shape of a CommonMark entity or numeric character reference. */
const entityExpression =
    /^&(?:[A-Za-z][A-Za-z0-9]*|#[0-9]{1,7}|#[Xx][0-9A-Fa-f]{1,6});$/;

type LinkOpenerType = {
    index: number;
    image: boolean;
    nested: number;
};

/** Links and images found inside one link or image, at most. */
const MAX_LINK_NESTING = 32;

/** Where a link found in a block takes its address from. */
type TargetType =
    | { form: "inline" | "autolink"; start: number; end: number }
    | { definition: DefinitionType };

type FoundLinkType = {
    link: MarkdownLinkType;
    start: number;
    target: TargetType;
};

type ScanStateType = {
    noClosingParen: boolean;
    noClosingAngle: boolean;
    unclosedQuote: string | undefined;
    unclosedCodeLengths: Set<number>;
    searches: Map<string, { from: number; at: number }>;
};

/** Where an address is written in the document, and how. */
export type MarkdownLinkPlaceType = {
    /** `definition` for a reference link, whose address its definition holds. */
    form: "inline" | "autolink" | "definition";
    /** Offset of the address, with its `<` when it has one. */
    start: number;
    /** Offset after the address. */
    end: number;
};

/** One link and where its address is written. */
export type LocatedMarkdownLinkType = {
    link: MarkdownLinkType;
    place: MarkdownLinkPlaceType;
};

/** A position in the lines of a document. */
type PositionType = { row: number; column: number };

/** What a link definition gives a reference link. */
type DefinitionType = {
    url: string;
    title: string | undefined;
    start: PositionType;
    end: PositionType;
};

/**
 * The links and images of a document in document order, each with the place
 * of its address as offsets into `markdown`.
 *
 * @example
 * locateMarkdownLinks("[a](b)")[0]?.place // { form: "inline", start: 4, end: 5 }
 */
export function locateMarkdownLinks(
    markdown: string,
): LocatedMarkdownLinkType[] {
    const bom = markdown.startsWith("\uFEFF") ? 1 : 0;
    const written = splitLinesKeepingBreaks(markdown.slice(bom));
    const {
        blocks,
        definitions: defined,
        lines,
    } = readMarkdownBlocks(markdown);
    const lineStarts = [bom];
    for (const line of written) {
        lineStarts.push(lineStarts.at(-1)! + line.length);
    }

    // Tabs are widened only before the text, so the difference in length
    // moves a column of the text back to where it is written.
    const offsetOf = ({ row, column }: PositionType): number => {
        const source = written[row]!.replace(/[\r\n]+$/, "");
        const widened = lines[row]!.length - source.length;

        return lineStarts[row]! + Math.max(0, column - widened);
    };

    const definitions = new Map<string, DefinitionType>();
    for (const { label, url, isAngled, title, start, end } of defined) {
        const key = normalizeLinkLabel(label);
        if (definitions.has(key)) continue;
        const address = decodeMarkdown(url);
        definitions.set(key, {
            url: isAngled ? address.replaceAll(" ", "%20") : address,
            title: title === undefined ? undefined : decodeMarkdown(title),
            start,
            end,
        });
    }

    const prose: (readonly MarkdownSegmentType[])[] = [];
    for (const block of blocks) {
        if (block.kind === "paragraph" || block.kind === "heading") {
            prose.push(block.segments);
        } else if (block.kind === "table") {
            for (const row of [block.header, ...block.rows]) {
                for (const cell of row) prose.push([cell]);
            }
        }
    }

    const result: LocatedMarkdownLinkType[] = [];
    for (const segments of prose) {
        const text = segments.map((segment) => segment.text).join("\n");
        const found: FoundLinkType[] = [];
        scanInline(text, definitions, found);
        found.sort((first, second) => first.start - second.start);
        const blockLines = findLineOffsets(text);
        for (const { link, target } of found) {
            const place =
                "definition" in target
                    ? {
                          form: "definition" as const,
                          start: offsetOf(target.definition.start),
                          end: offsetOf(target.definition.end),
                      }
                    : {
                          form: target.form,
                          start: offsetOf(
                              findPosition(blockLines, segments, target.start),
                          ),
                          end: offsetOf(
                              findPosition(blockLines, segments, target.end),
                          ),
                      };
            result.push({ link, place });
        }
    }

    return result;
}

/** The offset at which each line of a block starts. */
function findLineOffsets(text: string): number[] {
    const offsets = [0];
    let index = text.indexOf("\n");
    while (index !== -1) {
        offsets.push(index + 1);
        index = text.indexOf("\n", index + 1);
    }

    return offsets;
}

/** The row and column of an offset in the joined text of a block. */
function findPosition(
    offsets: readonly number[],
    segments: readonly MarkdownSegmentType[],
    offset: number,
): PositionType {
    let low = 0;
    let high = offsets.length - 1;
    while (low < high) {
        const middle = Math.ceil((low + high) / 2);
        if (offsets[middle]! <= offset) low = middle;
        else high = middle - 1;
    }
    const { row, column } = segments[low]!;

    return { row, column: column + offset - offsets[low]! };
}

/** Finds links in one paragraph with a delimiter stack. */
function scanInline(
    text: string,
    definitions: Map<string, DefinitionType>,
    found: FoundLinkType[],
): void {
    const openers: LinkOpenerType[] = [];
    // A link ends what the links open before it can become. Those below this
    // depth are such openers; an image is not ended.
    let endedBelow = 0;
    const state: ScanStateType = {
        noClosingParen: false,
        noClosingAngle: false,
        unclosedQuote: undefined,
        unclosedCodeLengths: new Set<number>(),
        searches: new Map<string, { from: number; at: number }>(),
    };
    let index = 0;
    while (index < text.length) {
        if (text.charAt(index) === "`") {
            index = skipCodeSpan(text, index, state);
            continue;
        }
        if (text.startsWith("<!--", index)) {
            const end = findNext(text, "-->", index + 4, state);
            if (end !== -1) {
                index = end + 3;
                continue;
            }
        }
        if (text.charAt(index) === "<" && !state.noClosingAngle) {
            const autolink = readAutolink(text, index);
            if (autolink !== undefined) {
                const target = {
                    form: "autolink" as const,
                    start: index,
                    end: autolink.next,
                };
                found.push({ link: autolink.link, start: index, target });
                index = autolink.next;
                continue;
            }
            if (findNext(text, ">", index + 1, state) === -1) {
                state.noClosingAngle = true;
            }
        }
        if (text.charAt(index) === "<" && !state.noClosingAngle) {
            const htmlEnd = readHtmlInline(text, index, state);
            if (htmlEnd !== undefined) {
                index = htmlEnd;
                continue;
            }
        }
        const image = text.startsWith("![", index);
        if (text.charAt(index) === "[" || image) {
            endedBelow = Math.min(endedBelow, openers.length);
            openers.push({ index, image, nested: 0 });
            index += image ? 2 : 1;
            continue;
        }
        if (text.charAt(index) === "]") {
            if (openers.length === 0) {
                index += 1;
                continue;
            }
            const openerIndex = openers.length - 1;
            const opener = openers[openerIndex] as LinkOpenerType;
            endedBelow = Math.min(endedBelow, openers.length);
            if (!opener.image && openerIndex < endedBelow) {
                openers.pop();
                markNested(openers, opener.nested);
                index += 1;
                continue;
            }
            if (opener.nested >= MAX_LINK_NESTING) {
                openers.pop();
                markNested(openers, opener.nested + 1);
                index += 1;
                continue;
            }
            const parsed = readLinkAt(text, opener, index, definitions, state);
            if (parsed !== undefined) {
                const { link, target } = parsed;
                found.push({ link, start: opener.index, target });
                openers.length = openerIndex;
                markNested(openers, opener.nested + 1);
                if (!opener.image) endedBelow = openers.length;
                index = parsed.next;
                continue;
            }
            openers.pop();
            markNested(openers, opener.nested);
            index += 1;
            continue;
        }
        if (text.charAt(index) === "\\" && index + 1 < text.length) {
            const next = text.charAt(index + 1);
            if (isAsciiPunctuation(next) || next === "\n") {
                index += 2;
                continue;
            }
        }
        index += 1;
    }
}

/** Records on the enclosing opener that it holds links `depth` deep. */
function markNested(openers: LinkOpenerType[], depth: number): void {
    const outer = openers.at(-1);
    if (outer !== undefined) outer.nested = Math.max(outer.nested, depth);
}

/** One inline, reference or collapsed link at `close`, or `undefined`. */
function readLinkAt(
    text: string,
    opener: LinkOpenerType,
    close: number,
    definitions: Map<string, DefinitionType>,
    state: ScanStateType,
): { link: MarkdownLinkType; target: TargetType; next: number } | undefined {
    const labelStart = opener.image ? opener.index + 2 : opener.index + 1;
    const kind = opener.image ? "image" : "link";
    const after = close + 1;

    if (text.charAt(after) === "(") {
        const inline = readInlineTarget(text, after, state);
        if (inline !== undefined) {
            return {
                link: {
                    kind,
                    text: decodeLinkText(text.slice(labelStart, close)),
                    url: inline.url,
                    title: inline.title,
                },
                target: inline.target,
                next: inline.next,
            };
        }
    }

    if (text.charAt(after) === "[") {
        const reference = readLabel(text, after);
        if (reference === undefined) return undefined;
        const definition =
            reference.text.length === 0
                ? findDefinition(text, labelStart, close, definitions)
                : definitions.get(normalizeLinkLabel(reference.text));
        if (definition === undefined) return undefined;

        return {
            link: {
                kind,
                text: decodeLinkText(text.slice(labelStart, close)),
                url: definition.url,
                title: definition.title,
            },
            target: { definition },
            next: reference.next,
        };
    }

    const definition = findDefinition(text, labelStart, close, definitions);
    if (definition === undefined) return undefined;

    return {
        link: {
            kind,
            text: decodeLinkText(text.slice(labelStart, close)),
            url: definition.url,
            title: definition.title,
        },
        target: { definition },
        next: after,
    };
}

/**
 * The definition for the link text between `start` and `end` used as a
 * label. A label over 999 characters matches nothing, so a failed `]`
 * never reads a long run of text.
 */
function findDefinition(
    text: string,
    start: number,
    end: number,
    definitions: Map<string, DefinitionType>,
): DefinitionType | undefined {
    if (definitions.size === 0 || end - start > 999) return undefined;

    return definitions.get(normalizeLinkLabel(text.slice(start, end)));
}

/**
 * The reference label between `[` and `]`: at most 999 characters and no
 * unescaped bracket, as CommonMark requires, so each attempt stays short.
 */
function readLabel(
    text: string,
    open: number,
): { text: string; next: number } | undefined {
    if (text.charAt(open) !== "[") return undefined;
    let index = open + 1;
    while (index < text.length && index - open <= 1000) {
        const character = text.charAt(index);
        if (character === "\\" && index + 1 < text.length) {
            index += 2;
            continue;
        }
        if (character === "[") return undefined;
        if (character === "]") {
            if (index - open - 1 > 999) return undefined;
            return { text: text.slice(open + 1, index), next: index + 1 };
        }
        index += 1;
    }

    return undefined;
}

/** An inline destination and optional title after `(`. */
function readInlineTarget(
    text: string,
    open: number,
    state: ScanStateType,
):
    | {
          url: string;
          title: string | undefined;
          target: TargetType;
          next: number;
      }
    | undefined {
    if (state.noClosingParen) return undefined;
    let index = skipMarkdownSpace(text, open + 1);
    const destination = readDestination(text, index);
    if (destination === undefined) {
        if (findNext(text, ")", index, state) === -1) {
            state.noClosingParen = true;
        }
        return undefined;
    }
    const target = {
        form: "inline" as const,
        start: index,
        end: destination.next,
    };
    index = skipMarkdownSpace(text, destination.next);
    const title =
        index > destination.next ? readTitle(text, index, state) : undefined;
    if (title !== undefined) index = skipMarkdownSpace(text, title.next);
    if (text.charAt(index) !== ")") {
        if (findNext(text, ")", index, state) === -1) {
            state.noClosingParen = true;
        }
        return undefined;
    }

    return {
        url: destination.url,
        title: title?.title,
        target,
        next: index + 1,
    };
}

/** A destination at `index`. */
function readDestination(
    text: string,
    start: number,
): { url: string; next: number } | undefined {
    if (text.charAt(start) === "<") {
        let index = start + 1;
        let url = "";
        while (index < text.length && text.charAt(index) !== ">") {
            const character = text.charAt(index);
            if (character === "\n" || character === "<") return undefined;
            if (
                character === "\\" &&
                index + 1 < text.length &&
                isAsciiPunctuation(text.charAt(index + 1))
            ) {
                url += character + text.charAt(index + 1);
                index += 2;
                continue;
            }
            url += character;
            index += 1;
        }
        if (text.charAt(index) !== ">") return undefined;

        return {
            url: decodeMarkdown(url).replaceAll(" ", "%20"),
            next: index + 1,
        };
    }

    let index = start;
    let depth = 0;
    let url = "";
    while (index < text.length) {
        const character = text.charAt(index);
        if (
            character === "\\" &&
            index + 1 < text.length &&
            isAsciiPunctuation(text.charAt(index + 1))
        ) {
            url += character + text.charAt(index + 1);
            index += 2;
            continue;
        }
        if (character === "(") depth += 1;
        if (character === ")") {
            if (depth === 0) break;
            depth -= 1;
        }
        if (character === " " || character === "\t" || character === "\n") {
            break;
        }
        url += character;
        index += 1;
    }
    if (url.length === 0 && text.charAt(index) !== ")") return undefined;

    return { url: decodeMarkdown(url), next: index };
}

/** A quoted or parenthesized title, or `undefined`. */
function readTitle(
    text: string,
    start: number,
    state?: ScanStateType,
): { title: string; next: number } | undefined {
    const opener = text.charAt(start);
    const closer = opener === "(" ? ")" : opener;
    if (opener !== '"' && opener !== "'" && opener !== "(") return undefined;
    if (state?.unclosedQuote === opener) return undefined;
    let index = start + 1;
    let title = "";
    while (index < text.length) {
        const character = text.charAt(index);
        if (
            character === "\\" &&
            index + 1 < text.length &&
            isAsciiPunctuation(text.charAt(index + 1))
        ) {
            title += character + text.charAt(index + 1);
            index += 2;
            continue;
        }
        if (character === closer) {
            return { title: decodeMarkdown(title), next: index + 1 };
        }
        // CommonMark: a title in parentheses cannot hold an unescaped `(`.
        if (opener === "(" && character === "(") return undefined;
        title += character;
        index += 1;
    }

    if (state !== undefined) state.unclosedQuote = opener;

    return undefined;
}

/**
 * `text.indexOf(needle, from)`, reusing the last search for `needle` while
 * `from` has not passed the match it found, so forward scans stay linear.
 */
function findNext(
    text: string,
    needle: string,
    from: number,
    state: ScanStateType,
): number {
    const last = state.searches.get(needle);
    if (
        last !== undefined &&
        from >= last.from &&
        (last.at === -1 || last.at >= from)
    ) {
        return last.at;
    }
    const at = text.indexOf(needle, from);
    state.searches.set(needle, { from, at });

    return at;
}

/** A CommonMark URI or email autolink, or `undefined`. */
function readAutolink(
    text: string,
    start: number,
): { link: MarkdownLinkType; next: number } | undefined {
    let close = start + 1;
    while (close < text.length && text.charAt(close) !== ">") {
        const code = text.charCodeAt(close);
        if (code <= 0x20 || code === 0x7f || code === 0x3c) return undefined;
        close += 1;
    }
    if (close >= text.length) return undefined;
    const inner = text.slice(start + 1, close);
    if (isUriAutolink(inner)) {
        return {
            link: {
                kind: "link",
                text: inner,
                url: inner,
                title: undefined,
            },
            next: close + 1,
        };
    }
    if (!isEmailAutolink(inner)) return undefined;

    return {
        link: {
            kind: "link",
            text: inner,
            url: `mailto:${inner}`,
            title: undefined,
        },
        next: close + 1,
    };
}

/** Whether `text` is a CommonMark absolute URI autolink. */
function isUriAutolink(text: string): boolean {
    const colon = text.indexOf(":");
    if (colon < 2 || colon > 32) return false;
    const scheme = text.slice(0, colon);
    if (!isAsciiLetter(scheme.charAt(0))) return false;
    for (let index = 1; index < scheme.length; index += 1) {
        const character = scheme.charAt(index);
        if (
            !isAsciiLetter(character) &&
            (character < "0" || character > "9") &&
            character !== "+" &&
            character !== "." &&
            character !== "-"
        ) {
            return false;
        }
    }
    for (let index = colon + 1; index < text.length; index += 1) {
        const character = text.charAt(index);
        if (character <= " " || character === "<" || character === ">") {
            return false;
        }
    }

    return true;
}

/** Whether `text` is a CommonMark email autolink. */
function isEmailAutolink(text: string): boolean {
    const at = text.indexOf("@");
    if (at <= 0 || at !== text.lastIndexOf("@")) return false;
    const local = text.slice(0, at);
    const domain = text.slice(at + 1);
    if (local.length === 0 || domain.length === 0) return false;
    for (let index = 0; index < local.length; index += 1) {
        if (!isEmailLocalCharacter(local.charAt(index))) return false;
    }
    const labels = domain.split(".");
    if (labels.length === 0) return false;
    for (const label of labels) {
        if (label.length === 0 || label.length > 63) return false;
        if (!isAsciiLetter(label.charAt(0)) && !isDigit(label.charAt(0))) {
            return false;
        }
        if (
            !isAsciiLetter(label.charAt(label.length - 1)) &&
            !isDigit(label.charAt(label.length - 1))
        ) {
            return false;
        }
        for (let index = 1; index < label.length - 1; index += 1) {
            const character = label.charAt(index);
            if (
                !isAsciiLetter(character) &&
                !isDigit(character) &&
                character !== "-"
            ) {
                return false;
            }
        }
    }

    return true;
}

/** Whether `character` may appear in the local part of an email autolink. */
function isEmailLocalCharacter(character: string): boolean {
    return (
        isAsciiLetter(character) ||
        isDigit(character) ||
        character === "." ||
        character === "!" ||
        character === "#" ||
        character === "$" ||
        character === "%" ||
        character === "&" ||
        character === "'" ||
        character === "*" ||
        character === "+" ||
        character === "/" ||
        character === "=" ||
        character === "?" ||
        character === "^" ||
        character === "_" ||
        character === "`" ||
        character === "{" ||
        character === "|" ||
        character === "}" ||
        character === "~" ||
        character === "-"
    );
}

/** Index after an inline HTML tag that starts at `start`, or `undefined`. */
function readHtmlInline(
    text: string,
    start: number,
    state: ScanStateType,
): number | undefined {
    if (text.charAt(start) !== "<") return undefined;
    if (text.startsWith("<!--", start)) {
        const end = findNext(text, "-->", start + 4, state);
        return end === -1 ? undefined : end + 3;
    }
    if (text.startsWith("<?", start)) {
        const end = findNext(text, "?>", start + 2, state);
        return end === -1 ? undefined : end + 2;
    }
    if (text.startsWith("<![CDATA[", start)) {
        const end = findNext(text, "]]>", start + 9, state);
        return end === -1 ? undefined : end + 3;
    }
    if (text.startsWith("<!", start) && isAsciiLetter(text.charAt(start + 2))) {
        const end = findNext(text, ">", start + 3, state);
        return end === -1 ? undefined : end + 1;
    }

    let index = start + 1;
    if (text.charAt(index) === "/") index += 1;
    if (!isAsciiLetter(text.charAt(index))) return undefined;
    index += 1;
    while (
        isAsciiLetter(text.charAt(index)) ||
        isDigit(text.charAt(index)) ||
        text.charAt(index) === "-"
    ) {
        index += 1;
    }
    if (text.charAt(start + 1) === "/") {
        while (text.charAt(index) === " " || text.charAt(index) === "\t") {
            index += 1;
        }
        return text.charAt(index) === ">" ? index + 1 : undefined;
    }
    while (index < text.length) {
        const spaceStart = index;
        while (
            text.charAt(index) === " " ||
            text.charAt(index) === "\t" ||
            text.charAt(index) === "\n"
        ) {
            index += 1;
        }
        if (text.charAt(index) === "/" && text.charAt(index + 1) === ">") {
            return index + 2;
        }
        if (text.charAt(index) === ">") return index + 1;
        if (index === spaceStart) return undefined;
        if (!isAttributeNameStart(text.charAt(index))) return undefined;
        index += 1;
        while (isAttributeNameCharacter(text.charAt(index))) index += 1;
        const afterName = index;
        while (
            text.charAt(index) === " " ||
            text.charAt(index) === "\t" ||
            text.charAt(index) === "\n"
        ) {
            index += 1;
        }
        if (text.charAt(index) !== "=") {
            index = afterName;
            continue;
        }
        index += 1;
        while (
            text.charAt(index) === " " ||
            text.charAt(index) === "\t" ||
            text.charAt(index) === "\n"
        ) {
            index += 1;
        }
        const quote = text.charAt(index);
        if (quote === '"' || quote === "'") {
            index += 1;
            while (index < text.length && text.charAt(index) !== quote) {
                index += 1;
            }
            if (text.charAt(index) !== quote) return undefined;
            index += 1;
            continue;
        }
        const valueStart = index;
        while (
            index < text.length &&
            text.charAt(index) !== " " &&
            text.charAt(index) !== "\t" &&
            text.charAt(index) !== "\n" &&
            text.charAt(index) !== '"' &&
            text.charAt(index) !== "'" &&
            text.charAt(index) !== "=" &&
            text.charAt(index) !== "<" &&
            text.charAt(index) !== ">" &&
            text.charAt(index) !== "`"
        ) {
            index += 1;
        }
        if (index === valueStart) return undefined;
    }

    return undefined;
}

/** Whether `character` may start an HTML attribute name. */
function isAttributeNameStart(character: string): boolean {
    return isAsciiLetter(character) || character === "_" || character === ":";
}

/** Whether `character` may continue an HTML attribute name. */
function isAttributeNameCharacter(character: string): boolean {
    return (
        isAttributeNameStart(character) ||
        isDigit(character) ||
        character === "." ||
        character === "-"
    );
}

/** Whether `character` is an ASCII digit. */
function isDigit(character: string): boolean {
    return character >= "0" && character <= "9";
}

/** Index after a code span, or after the opening ticks when unclosed. */
function skipCodeSpan(
    text: string,
    start: number,
    state?: ScanStateType,
): number {
    let index = start;
    while (text.charAt(index) === "`") index += 1;
    const length = index - start;
    if (state?.unclosedCodeLengths.has(length) === true) return index;
    let cursor = index;
    while (cursor < text.length) {
        if (text.charAt(cursor) !== "`") {
            cursor += 1;
            continue;
        }
        let end = cursor;
        while (text.charAt(end) === "`") end += 1;
        if (end - cursor === length) return end;
        cursor = end;
    }

    if (state !== undefined) state.unclosedCodeLengths.add(length);

    return index;
}

/** Decodes link text, including hard breaks at a line ending. */
function decodeLinkText(text: string): string {
    let prepared = "";
    let index = 0;
    while (index < text.length) {
        if (text.charAt(index) === "\\" && text.charAt(index + 1) === "\n") {
            prepared += "\n";
            index += 2;
            continue;
        }
        if (text.charAt(index) === " ") {
            let spaces = index;
            while (text.charAt(spaces) === " ") spaces += 1;
            if (spaces - index >= 2 && text.charAt(spaces) === "\n") {
                prepared += "\n";
                index = spaces + 1;
                continue;
            }
            prepared += text.slice(index, spaces);
            index = spaces;
            continue;
        }
        prepared += text.charAt(index);
        index += 1;
    }

    return decodeMarkdown(prepared);
}

/** Decodes backslash escapes and character references. */
function decodeMarkdown(text: string): string {
    let result = "";
    let index = 0;
    while (index < text.length) {
        const character = text.charAt(index);
        if (
            character === "\\" &&
            index + 1 < text.length &&
            isAsciiPunctuation(text.charAt(index + 1))
        ) {
            result += text.charAt(index + 1);
            index += 2;
            continue;
        }
        if (character === "&") {
            const decoded = readEntity(text, index);
            if (decoded !== undefined) {
                result += decoded.value;
                index = decoded.next;
                continue;
            }
        }
        result += character;
        index += 1;
    }

    return result;
}

/** One character reference that ends with `;`, or `undefined`. */
function readEntity(
    text: string,
    start: number,
): { value: string; next: number } | undefined {
    let end = start + 1;
    while (end < text.length && end - start <= 32 && text.charAt(end) !== ";") {
        end += 1;
    }
    if (text.charAt(end) !== ";" || end - start > 32) return undefined;
    const raw = text.slice(start, end + 1);
    if (!entityExpression.test(raw)) return undefined;
    const decoded = unescapeHtmlEntities(raw);
    // HTML5 decodes a known prefix such as `&not` in `&notit;`; CommonMark
    // needs the whole name, and only `&semi;` decodes to text ending in `;`.
    if (decoded === raw || (decoded.length > 1 && decoded.endsWith(";"))) {
        return undefined;
    }

    return { value: decoded, next: end + 1 };
}

/** The form in which two link labels are compared. */
function normalizeLinkLabel(label: string): string {
    return label.trim().replace(/\s+/g, " ").toLowerCase().toUpperCase();
}

/** Index of the next non-space. */
function skipMarkdownSpace(text: string, start: number): number {
    let index = start;
    while (
        index < text.length &&
        (text.charAt(index) === " " ||
            text.charAt(index) === "\t" ||
            text.charAt(index) === "\n")
    ) {
        index += 1;
    }

    return index;
}

/** Whether `character` is an ASCII letter. */
function isAsciiLetter(character: string): boolean {
    return (
        (character >= "A" && character <= "Z") ||
        (character >= "a" && character <= "z")
    );
}
