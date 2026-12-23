import { isDotListed, writeClassSource } from "../utils/class-source.util.js";
import { foldCase } from "../utils/fold-case.util.js";
import { dotSegmentSource, parseGlob } from "../utils/parse-glob.util.js";
import type {
    GlobNodeType,
    GlobOptionsType,
} from "../utils/parse-glob.util.js";

/** Longest compiled source that `.test` still accepts. */
const maximumSourceLength = 30_000;

/** Most ways the groups of one pattern may be tried against one path. */
const maximumChoices = 256;

/** Most open-ended pieces that may try each other in one segment. */
const maximumOpenPieces = 2;

/** Most pieces written, which bounds the copies `!(…)` makes. */
const maximumWrittenPieces = 100_000;

type GroupNodeType = Extract<GlobNodeType, { kind: "group" }>;

/** Whether a piece can sit at the start of a path segment. */
type SegmentStartType = "always" | "maybe" | "never";

/** What the writer of one expression carries along. */
type WriterType = {
    options: GlobOptionsType;
    captures: number;
    written: number;
    /** Only `!(…)` reads what follows a group. */
    hasNegation: boolean;
};

/**
 * Builds an anchored `RegExp` with the meaning of `glob`. A glob past a
 * limit, or whose expression could backtrack badly, gives an expression
 * that matches nothing.
 */
export function compileGlobRegExp(
    glob: string,
    options: GlobOptionsType,
): RegExp {
    const { alternatives, isNegated, matchesEmpty } = parseGlob(glob);
    if (
        alternatives === undefined ||
        !isSafeToBacktrack(alternatives, options)
    ) {
        return /(?!)/;
    }

    const writer: WriterType = {
        options,
        captures: 0,
        written: 0,
        hasNegation: alternatives.some(holdsNegation),
    };
    const sources = alternatives.map((nodes) =>
        writeSequence(writer, nodes, [], "always"),
    );
    const body =
        sources.length === 1
            ? (sources[0] as string)
            : `(?:${sources.join("|")})`;
    const whole = `(?:\\.\\/)*(?!\\.\\/)${matchesEmpty ? "" : "(?!$)"}${body}$`;
    const source = isNegated ? `^(?!${whole})[\\s\\S]*$` : `^${whole}`;
    if (
        writer.written > maximumWrittenPieces ||
        source.length > maximumSourceLength
    ) {
        return /(?!)/;
    }

    return new RegExp(source, options.ignoreCase ? "i" : "");
}

/** Whether a `!(…)` group is among `nodes`, at any depth. */
function holdsNegation(nodes: GlobNodeType[]): boolean {
    return nodes.some(
        (node) =>
            node.kind === "group" &&
            (node.mark === "!" || node.options.some(holdsNegation)),
    );
}

/**
 * Whether the expression for these alternatives stays quick on any path.
 * A regular expression tries every way to share the text between
 * open-ended pieces and between group options, so both are limited.
 */
function isSafeToBacktrack(
    alternatives: GlobNodeType[][],
    options: GlobOptionsType,
): boolean {
    const budget = { choices: 1, isSafe: true };
    for (const nodes of alternatives) {
        budget.choices = 1;
        let openPieces = 0;
        let openGlobstars = 0;
        nodes.forEach((node, index) => {
            if (node.kind === "slash") openPieces = 0;
            else if (
                node.kind === "globstar" ||
                node.kind === "globstarSlash"
            ) {
                openPieces = 0;
                if (readLockedEnd(nodes, index) < 0) openGlobstars += 1;
            } else if (node.kind === "star") {
                if (readLockedEnd(nodes, index) < 0) openPieces += 1;
            } else if (node.kind === "starSegment") openPieces += 1;
            else if (node.kind === "group") {
                openPieces += countOpenPieces(node, options, budget);
            }
            if (openPieces > maximumOpenPieces) budget.isSafe = false;
        });
        if (openGlobstars > maximumOpenPieces) budget.isSafe = false;
    }

    return budget.isSafe;
}

/**
 * The most open-ended pieces one option of a group adds. Also counts the
 * choices, and refuses a repeated group that can split a text two ways.
 */
function countOpenPieces(
    node: GroupNodeType,
    options: GlobOptionsType,
    budget: { choices: number; isSafe: boolean },
): number {
    const isDistinct = haveDistinctStarts(node.options, options);
    const isRepeat = node.mark === "*" || node.mark === "+";
    if (isRepeat && !isDistinct) budget.isSafe = false;
    if (!isDistinct || node.mark === "?") {
        budget.choices *= node.options.length + (node.mark === "?" ? 1 : 0);
        if (budget.choices > maximumChoices) budget.isSafe = false;
    }

    let most = isRepeat || node.mark === "!" ? 1 : 0;
    for (const nodes of node.options) {
        let open = isRepeat || node.mark === "!" ? 1 : 0;
        for (const piece of nodes) {
            if (piece.kind === "star" || piece.kind === "starSegment") {
                open += 1;
            } else if (piece.kind === "group") {
                open += countOpenPieces(piece, options, budget);
            }
        }
        most = Math.max(most, open);
    }

    return most;
}

/**
 * Whether no option can be the start of another, so at most one of them
 * matches at a place. Only options of one-character pieces are compared.
 */
function haveDistinctStarts(
    options: GlobNodeType[][],
    { ignoreCase }: GlobOptionsType,
): boolean {
    if (options.length > maximumChoices) return false;
    if (options.some((nodes) => !nodes.every(isOneCharacter))) return false;
    if (options.some((nodes) => nodes.length === 0)) return false;

    const fold = (node: GlobNodeType): string | undefined => {
        if (node.kind !== "literal") return undefined;
        return ignoreCase ? foldCase(node.value) : node.value;
    };

    return options.every((left, index) =>
        options.slice(index + 1).every((right) =>
            left.slice(0, right.length).some((node, position) => {
                const first = fold(node);
                const second = fold(right[position] as GlobNodeType);
                return (
                    first !== undefined &&
                    second !== undefined &&
                    first !== second
                );
            }),
        ),
    );
}

/** Whether a node takes exactly one character of a segment. */
function isOneCharacter(node: GlobNodeType): boolean {
    return (
        node.kind === "literal" ||
        node.kind === "question" ||
        node.kind === "characterClass"
    );
}

/**
 * For a star or globstar at `index` that needs no backtracking, the index
 * after its fixed text, else `-1`. That holds when fixed text and then
 * another one of its sort follow: the first place the text fits is always
 * as good as any later one.
 */
function readLockedEnd(nodes: GlobNodeType[], index: number): number {
    const isStar = nodes[index]?.kind === "star";
    if (!isStar && nodes[index]?.kind !== "globstarSlash") return -1;

    let end = index + 1;
    while (end < nodes.length) {
        const node = nodes[end] as GlobNodeType;
        const isFixed = isOneCharacter(node) || node.kind === "notDots";
        if (!isFixed && (isStar || node.kind !== "slash")) break;
        end += 1;
    }
    const stop = nodes[end]?.kind;
    if (end === index + 1) return -1;
    if (isStar) return stop === "star" ? end : -1;
    if (nodes[end - 1]?.kind !== "slash") return -1;

    return stop === "globstar" || stop === "globstarSlash" ? end : -1;
}

/**
 * Writes the source for `nodes`. `after` is what follows them in the same
 * segment, which `!(…)` has to read.
 */
function writeSequence(
    writer: WriterType,
    nodes: GlobNodeType[],
    after: GlobNodeType[],
    start: SegmentStartType,
): string {
    let source = "";
    let segmentStart = start;
    let index = 0;
    while (index < nodes.length) {
        writer.written += 1;
        if (writer.written > maximumWrittenPieces) return "";
        const node = nodes[index] as GlobNodeType;
        const lockedEnd = readLockedEnd(nodes, index);
        if (lockedEnd >= 0) {
            source += writeLocked(
                writer,
                nodes,
                index,
                lockedEnd,
                segmentStart,
            );
            index = lockedEnd;
            segmentStart = node.kind === "star" ? "never" : "always";
            continue;
        }
        source +=
            node.kind === "group"
                ? writeGroup(
                      writer,
                      node,
                      readFollowing(writer, nodes, index, after),
                      segmentStart,
                  )
                : writeNode(writer, node, segmentStart);
        segmentStart = readNextStart(node, segmentStart);
        index += 1;
    }

    return source;
}

/** What follows the node at `index`, copied only when `!(…)` needs it. */
function readFollowing(
    writer: WriterType,
    nodes: GlobNodeType[],
    index: number,
    after: GlobNodeType[],
): GlobNodeType[] {
    if (!writer.hasNegation) return after;

    writer.written += nodes.length - index + after.length;
    if (writer.written > maximumWrittenPieces) return [];

    return [...nodes.slice(index + 1), ...after];
}

/** Writes a star or globstar with its fixed text as a group that never retries. */
function writeLocked(
    writer: WriterType,
    nodes: GlobNodeType[],
    index: number,
    end: number,
    start: SegmentStartType,
): string {
    const isStar = nodes[index]?.kind === "star";
    const guard = isStar ? writeDotGuard(writer, start) : "";
    const open = isStar ? "[^/]*?" : `(?:${writeSegment(writer)}\\/)*?`;
    writer.captures += 1;
    const number = writer.captures;
    const text = writeSequence(
        writer,
        nodes.slice(index + 1, end),
        [],
        isStar ? "never" : "always",
    );

    return `${guard}(?=(${open}${text}))(?:\\${number})`;
}

/** Writes one node that is not a group. */
function writeNode(
    writer: WriterType,
    node: Exclude<GlobNodeType, GroupNodeType>,
    start: SegmentStartType,
): string {
    const guard = writeDotGuard(writer, start);
    if (node.kind === "literal") return escapeRegExpCharacter(node.value);
    if (node.kind === "notDots") return `(?!${dotSegmentSource})`;
    if (node.kind === "slash") return "\\/";
    if (node.kind === "question") return `${guard}[^/]`;
    if (node.kind === "star") return `${guard}[^/]*`;
    if (node.kind === "starSegment") return `${guard}[^/]+`;
    if (node.kind === "globstarSlash") {
        return `(?:${writeSegment(writer)}\\/)*`;
    }
    if (node.kind === "globstar") {
        const segment = writeSegment(writer);
        return `(?:${segment}\\/)*${segment}`;
    }

    return `${isDotListed(node) ? "" : guard}${writeClassSource(node)}`;
}

/** The source for any one segment a globstar may cross. */
function writeSegment(writer: WriterType): string {
    return writer.options.dot ? `(?!${dotSegmentSource})[^/]*` : "(?!\\.)[^/]*";
}

/** The lookahead that keeps a wildcard off the dot of a hidden name. */
function writeDotGuard(writer: WriterType, start: SegmentStartType): string {
    if (writer.options.dot || start === "never") return "";

    return start === "always" ? "(?!\\.)" : "(?!(?<![^/])\\.)";
}

/** Writes an extended group. */
function writeGroup(
    writer: WriterType,
    node: GroupNodeType,
    after: GlobNodeType[],
    start: SegmentStartType,
): string {
    const { mark, options } = node;
    if (mark === "!") {
        const end = after.findIndex(
            (next) => next.kind === "slash" || next.kind.startsWith("globstar"),
        );
        const rest = end < 0 ? after : after.slice(0, end);
        const probe = writeSequence(
            writer,
            [{ kind: "group", mark: "@", options }, ...rest],
            [],
            start,
        );

        return `${writeDotGuard(writer, start)}(?!${probe}(?![^/]))[^/]*`;
    }

    const isRepeat = mark === "*" || mark === "+";
    // A later repeat is past the start, so the dot guard has to look.
    const inside = isRepeat && start === "always" ? "maybe" : start;
    const inner = options
        .map((nodes) => writeSequence(writer, nodes, after, inside))
        .join("|");

    return `(?:${inner})${mark === "@" ? "" : mark}`;
}

/** Where the piece after `node` can sit. */
function readNextStart(
    node: GlobNodeType,
    start: SegmentStartType,
): SegmentStartType {
    if (node.kind === "slash" || node.kind === "globstarSlash") {
        return "always";
    }
    // It takes no character.
    if (node.kind === "notDots") return start;
    // A star at a segment start already keeps everything after it off the dot.
    if (node.kind === "group") return start === "never" ? "never" : "maybe";

    return "never";
}

/** Escapes a literal for a regular expression. */
function escapeRegExpCharacter(character: string): string {
    return /[\\^$.*+?()[\]{}|/]/u.test(character)
        ? `\\${character}`
        : character;
}
