import {
    createLinkTargetState,
    readLinkTarget,
    type LinkTargetStateType,
} from "../utils/link-target.util.js";
import type { DelimiterRunType } from "./strip-markdown.type.js";

const whitespaceExpression = /^\s?$/u;
const punctuationExpression = /[\p{P}\p{S}]/u;

/** An address or an email in angle brackets. */
const autolinkExpression =
    /<([a-z][a-z\d+.-]{1,31}:[^\s<>]*|[^\s<>@]+@[^\s<>@]+)>/iy;

/** An HTML tag or a comment, as CommonMark defines them in a line. */
const htmlExpression =
    /<(?:[a-z][a-z\d-]*(?:\s+[a-z_:][\w:.-]*(?:\s*=\s*(?:[^\s"'=<>`]+|'[^']*'|"[^"]*"))?)*\s*\/?|\/[a-z][a-z\d-]*\s*|!--(?:(?!-->|<!--)[\s\S])*--)>/iy;

/** A character reference such as `&amp;` or `&#38;`. */
const referenceExpression =
    /&(?:#x[\da-f]{1,6}|#\d{1,7}|[a-z][a-z\d]{1,31});/iy;

/**
 * Removes the inline markers of one paragraph: emphasis, strikethrough, code,
 * links, images and backslash escapes. `references` holds the labels that the
 * document defines, as `normalizeLabel` writes them. With `decodeReference`,
 * HTML tags outside code are removed too, and it reads each character
 * reference; without it, both stay as they are. An image leaves its alternative
 * text, or nothing with `dropImages`.
 *
 * The text is read once from left to right. An emphasis marker is paired by
 * the CommonMark rules, and a link closes the emphasis that starts in it.
 *
 * @example
 * stripInlineMarkdown("**a *b*** [c](d)", new Set()) // "a b c"
 */
export function stripInlineMarkdown(
    text: string,
    references: ReadonlySet<string>,
    {
        decodeReference,
        dropImages = false,
    }: {
        decodeReference?: (reference: string) => string;
        dropImages?: boolean;
    } = {},
): string {
    const parts: string[] = [];
    const openRuns: DelimiterRunType[] = [];
    const openLinks: { close: number; end: number; runs: number }[] = [];
    const failedSearches = new Map<string, number>();
    const brackets = matchBrackets(text);
    const lastCodeFences = findLastCodeFences(text);
    const targets = createLinkTargetState(text);

    let index = 0;
    while (index < text.length) {
        const link = openLinks.at(-1);
        if (link?.close === index) {
            openRuns.length = link.runs;
            openLinks.pop();
            index = link.end;
            continue;
        }

        const character = text.charAt(index);
        if (character === "\\" && isAsciiPunctuation(text.charAt(index + 1))) {
            parts.push(text.charAt(index + 1));
            index += 2;
            continue;
        }
        // A backslash before a line break is a hard break, not text.
        if (character === "\\" && text.charAt(index + 1) === "\n") {
            index += 1;
            continue;
        }
        if (character === "`") {
            const code = readCode(text, index, lastCodeFences);
            parts.push(code.content);
            index = code.end;
            continue;
        }
        const html =
            decodeReference && matchAt(htmlExpression, text, index)?.[0];
        if (html !== undefined) {
            index += html.length;
            continue;
        }
        const reference =
            decodeReference && matchAt(referenceExpression, text, index)?.[0];
        if (reference !== undefined) {
            parts.push(decodeReference!(reference));
            index += reference.length;
            continue;
        }
        if (character === "<") {
            const address = matchAt(autolinkExpression, text, index);
            // A tag or a comment stays as written, with what is in it.
            const written = address
                ? address[0]
                : (matchAt(htmlExpression, text, index)?.[0] ?? character);
            parts.push(address?.[1] ?? written);
            index += written.length;
            continue;
        }
        if (character === "[" || text.startsWith("![", index)) {
            const open = character === "[" ? index : index + 1;
            const close = brackets.get(open);
            const end =
                close === undefined
                    ? undefined
                    : findLinkEnd({
                          text,
                          open,
                          close,
                          brackets,
                          references,
                          targets,
                      });
            if (end !== undefined && dropImages && character === "!") {
                index = end;
                continue;
            }
            if (close !== undefined && end !== undefined) {
                openLinks.push({ close, end, runs: openRuns.length });
                index = open + 1;
                continue;
            }
        }
        if (character === "*" || character === "_" || character === "~") {
            const run = readRun(text, index, parts.length);
            parts.push("");
            closeRuns({
                run,
                openRuns,
                firstRun: openLinks.at(-1)?.runs ?? 0,
                parts,
                failedSearches,
            });
            index = run.end;
            continue;
        }

        parts.push(character);
        index += 1;
    }

    return parts.join("");
}

/** The match of a sticky `expression` at `index` of `text`. */
function matchAt(
    expression: RegExp,
    text: string,
    index: number,
): RegExpExecArray | null {
    expression.lastIndex = index;

    return expression.exec(text);
}

/**
 * The form in which two link labels are compared.
 *
 * @example
 * normalizeLabel(" The  Label") // "the label"
 */
export function normalizeLabel(label: string): string {
    return label.trim().replace(/\s+/g, " ").toLowerCase();
}

/** The closing `]` of each `[`. A bracket in code or after `\` is text. */
function matchBrackets(text: string): Map<number, number> {
    const pairs = new Map<number, number>();
    const open: number[] = [];
    const lastCodeFences = findLastCodeFences(text);
    let index = 0;
    while (index < text.length) {
        const character = text.charAt(index);
        if (character === "`") {
            index = readCode(text, index, lastCodeFences).end;
            continue;
        }
        if (character === "\\") index += 1;
        if (character === "[") open.push(index);
        if (character === "]") {
            const start = open.pop();
            if (start !== undefined) pairs.set(start, index);
        }
        index += 1;
    }

    return pairs;
}

/** Where the last run of backticks of each length starts. */
function findLastCodeFences(text: string): Map<number, number> {
    const last = new Map<number, number>();
    for (const { 0: fence, index } of text.matchAll(/`+/g)) {
        last.set(fence.length, index);
    }

    return last;
}

/** Reads the code at `index`, or the backticks when nothing closes them. */
function readCode(
    text: string,
    index: number,
    lastCodeFences: Map<number, number>,
): { content: string; end: number } {
    let start = index;
    while (text.charAt(start) === "`") start += 1;
    const length = start - index;
    const fences = { content: text.slice(index, start), end: start };
    if ((lastCodeFences.get(length) ?? 0) <= index) return fences;

    let close = text.indexOf("`", start);
    while (close !== -1) {
        let end = close;
        while (text.charAt(end) === "`") end += 1;
        if (end - close === length) {
            const code = text.slice(start, close).replaceAll("\n", " ");
            const isPadded =
                code.startsWith(" ") &&
                code.endsWith(" ") &&
                code.trim() !== "";

            return { content: isPadded ? code.slice(1, -1) : code, end };
        }
        close = text.indexOf("`", end);
    }

    return fences;
}

/** Index after a link or an image, or `undefined` when it is not one. */
function findLinkEnd({
    text,
    open,
    close,
    brackets,
    references,
    targets,
}: {
    text: string;
    open: number;
    close: number;
    brackets: Map<number, number>;
    references: ReadonlySet<string>;
    targets: LinkTargetStateType;
}): number | undefined {
    const target =
        text.charAt(close + 1) === "("
            ? readLinkTarget(text, close + 1, targets)
            : undefined;
    if (target !== undefined) return target.next;
    if (references.size === 0) return undefined;

    const next = text.charAt(close + 1) === "[" ? close + 1 : undefined;
    const nextClose = next === undefined ? undefined : brackets.get(next);
    if (next !== undefined && nextClose !== undefined) {
        const label = text.slice(next + 1, nextClose);
        const isKnown = references.has(
            normalizeLabel(label || text.slice(open + 1, close)),
        );
        if (isKnown) return nextClose + 1;
    }

    // A label has at most 999 characters, so a long one is not read.
    if (close - open > 1000) return undefined;
    return references.has(normalizeLabel(text.slice(open + 1, close)))
        ? close + 1
        : undefined;
}

/** Reads the run of one marker at `index` and what it may do. */
function readRun(text: string, index: number, part: number): DelimiterRunType {
    const marker = text.charAt(index);
    let end = index;
    while (text.charAt(end) === marker) end += 1;

    const before = readCharacterBefore(text, index);
    const after = String.fromCodePoint(text.codePointAt(end) ?? 32);
    const isAfterSpace = whitespaceExpression.test(before);
    const isBeforeSpace = whitespaceExpression.test(after);
    const isAfterPunctuation = punctuationExpression.test(before);
    const isBeforePunctuation = punctuationExpression.test(after);
    const opens =
        !isBeforeSpace &&
        (!isBeforePunctuation || isAfterSpace || isAfterPunctuation);
    const closes =
        !isAfterSpace &&
        (!isAfterPunctuation || isBeforeSpace || isBeforePunctuation);
    const isWordInner = marker === "_" && opens && closes;

    return {
        marker,
        length: end - index,
        left: end - index,
        end,
        part,
        canOpen: opens && (!isWordInner || isAfterPunctuation),
        canClose: closes && (!isWordInner || isBeforePunctuation),
    };
}

/** The whole character that ends at `index`, or a space at the start. */
function readCharacterBefore(text: string, index: number): string {
    if (index === 0) return " ";
    const code = text.charCodeAt(index - 1);
    const isLowSurrogate = code >= 0xdc00 && code <= 0xdfff;

    return text.slice(Math.max(0, index - (isLowSurrogate ? 2 : 1)), index);
}

/**
 * Pairs `run` with the open runs before it, and writes to `parts` the markers
 * that stay. `failedSearches` keeps where a search found nothing, so that no
 * run is looked at twice for the same kind of closing run.
 */
function closeRuns({
    run,
    openRuns,
    firstRun,
    parts,
    failedSearches,
}: {
    run: DelimiterRunType;
    openRuns: DelimiterRunType[];
    firstRun: number;
    parts: string[];
    failedSearches: Map<string, number>;
}): void {
    const kind = `${run.marker}${String(run.canOpen)}${String(
        run.marker === "~" ? Math.min(run.length, 3) : run.length % 3,
    )}`;
    while (run.canClose && run.left > 0) {
        const oldest = failedSearches.get(kind) ?? -1;
        let position = openRuns.length - 1;
        while (
            position >= firstRun &&
            openRuns[position]!.part > oldest &&
            !canPair(openRuns[position]!, run)
        ) {
            position -= 1;
        }
        const opener = openRuns[position];
        if (
            opener === undefined ||
            position < firstRun ||
            opener.part <= oldest
        ) {
            failedSearches.set(kind, run.part - 1);
            break;
        }

        const used =
            run.marker === "~" ? run.left : Math.min(2, opener.left, run.left);
        opener.left -= used;
        run.left -= used;
        parts[opener.part] = opener.marker.repeat(opener.left);
        openRuns.length = opener.left > 0 ? position + 1 : position;
    }

    parts[run.part] = run.marker.repeat(run.left);
    if (run.canOpen && run.left > 0) openRuns.push(run);
}

/** Whether `opener` and `closer` can enclose emphasis or strikethrough. */
function canPair(opener: DelimiterRunType, closer: DelimiterRunType): boolean {
    if (opener.marker !== closer.marker) return false;
    if (closer.marker === "~") {
        return opener.length === closer.length && closer.length <= 2;
    }
    if (!opener.canClose && !closer.canOpen) return true;

    return (
        (opener.length + closer.length) % 3 !== 0 ||
        (opener.length % 3 === 0 && closer.length % 3 === 0)
    );
}

/** Whether `character` is ASCII punctuation, which a backslash escapes. */
function isAsciiPunctuation(character: string): boolean {
    return /^[!-/:-@[-`{-~]$/.test(character);
}
