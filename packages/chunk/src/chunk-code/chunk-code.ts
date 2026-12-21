import type { ChunkType, CountTokensType } from "../types/chunk.type.js";
import {
    type AtomType,
    keepTogetherRank,
    listAtoms,
    packAtoms,
    paragraphRank,
} from "../utils/atoms.util.js";
import { readChunkOptions } from "../utils/chunk-options.util.js";
import { createFits, type RangeType, trimRange } from "../utils/range.util.js";
import type { ChunkCodeArgumentsType } from "./chunk-code.type.js";

/** The rank of a piece that starts at a line, as `listAtoms` gives it. */
const lineRank = 3;

/** A line of source, as `String#slice` counts it. */
type CodeLineType = {
    start: number;
    end: number;
    indent: number;
    blank: boolean;
    closer: boolean;
};

/**
 * Splits source code into chunks of at most `maxTokens` tokens, in order.
 *
 * The call takes the code itself, which uses every default, or one arguments
 * object. The split does not parse a language. A chunk ends first at a blank
 * line that sits before a line with no indentation, then at a line that
 * returns to the smallest indentation of the piece, then at a blank line,
 * then at a line break, then as `chunkText` cuts text. Closing lines
 * such as `}` stay with the line above them when they fit together.
 * Indentation is kept, and nothing but whitespace at the cuts is lost.
 *
 * A text that fits is one chunk, and an empty text or one of only whitespace
 * gives `[]`. With `overlapTokens` above 0, a chunk starts by repeating the
 * end of the chunk before it, as in `chunkText`. For every chunk, `text` is
 * `input.slice(start, end)` and `tokenCount` is `countTokens(text)`. The
 * input is not changed.
 *
 * @returns The chunks, in the order of the code.
 * @throws {@link RangeError} When `maxTokens` is not a positive integer.
 * @throws {@link RangeError} When `overlapTokens` is not a non-negative integer below `maxTokens`.
 * @throws {@link RangeError} When one character alone counts more than `maxTokens`.
 * @throws {@link RangeError} The engine's own error, when `locale` is not a language tag it accepts and the text has to be cut into sentences, words or characters.
 * @example
 * chunkCode({ code: "function a() {\n    return 1;\n}\n\nfunction b() {\n    return 2;\n}", maxTokens: 12, overlapTokens: 0, countTokens: (text) => text.split(/\s+/).filter(Boolean).length })
 * // [
 * //     { text: "function a() {\n    return 1;\n}", start: 0, end: 30, tokenCount: 6 },
 * //     { text: "function b() {\n    return 2;\n}", start: 32, end: 62, tokenCount: 6 },
 * // ]
 * @see {@link chunkText} Splits plain text, which has no indentation structure.
 * @see {@link chunkMarkdown} Splits Markdown and keeps a fenced code block whole when it fits.
 * @see {@link mergeChunks} Joins chunks of one document that overlap or touch.
 * @see {@link estimateTokenCount} Estimates the tokens of a text, which is the default `countTokens`.
 */
export function chunkCode(input: string | ChunkCodeArgumentsType): ChunkType[] {
    const { code, ...options } =
        typeof input === "string" ? { code: input } : input;
    const { maxTokens, overlapTokens, countTokens, locale } = readChunkOptions(
        "chunkCode",
        options,
    );
    const range = trimRange(code, { start: 0, end: code.length });
    if (range.start === range.end) return [];

    const fitsMaxTokens = createFits(code, countTokens, maxTokens);
    const atoms = listCodeAtoms({
        text: code,
        range,
        fits: fitsMaxTokens,
        locale,
        maxTokens,
    });
    const ranges =
        overlapTokens > 0
            ? packAtoms({
                  atoms,
                  fits: fitsMaxTokens,
                  overlapFits: createFits(code, countTokens, overlapTokens),
              })
            : packAtoms({ atoms, fits: fitsMaxTokens });

    return ranges.map((span) => createChunk(code, countTokens, span));
}

/** Makes the chunk of a span, trimmed. */
function createChunk(
    text: string,
    countTokens: CountTokensType,
    span: RangeType,
): ChunkType {
    const { start, end } = trimRange(text, span);
    const chunk = text.slice(start, end);

    return { text: chunk, start, end, tokenCount: countTokens(chunk) };
}

/**
 * Splits source into atoms that each fit, cutting at code boundaries first
 * and then as `listAtoms` cuts text.
 */
function listCodeAtoms({
    text,
    range,
    fits,
    locale,
    maxTokens,
}: {
    text: string;
    range: RangeType;
    fits: (span: RangeType) => boolean;
    locale: string;
    maxTokens: number;
}): AtomType[] {
    return splitCode(range, 6);

    /** Splits one span at the next code boundary, or as text when none is left. */
    function splitCode(piece: RangeType, rank: number): AtomType[] {
        if (fits(piece)) return [{ ...piece, rank }];

        const parts =
            rank === 6
                ? splitBeforeUnindented(text, piece)
                : rank === 5
                  ? splitAtIndentReturn(text, piece)
                  : undefined;
        if (parts !== undefined && parts.length > 1) {
            const atoms: AtomType[] = [];
            for (const [index, part] of parts.entries()) {
                atoms.push(
                    ...splitCode(part, index === 0 ? rank : rank === 6 ? 6 : 5),
                );
            }

            return atoms;
        }
        if (rank > 4) return splitCode(piece, rank - 1);

        return keepClosingLines(
            text,
            listAtoms({
                text,
                range: piece,
                rank: paragraphRank,
                fits,
                locale,
                functionName: "chunkCode",
                maxTokens,
            }),
        );
    }
}

/**
 * Makes each closing line that starts an atom an atom of its own that stays
 * with the line above it, and cuts that line from the atom it ends.
 */
function keepClosingLines(text: string, atoms: AtomType[]): AtomType[] {
    const kept: AtomType[] = [];
    for (const atom of atoms) {
        const previous = kept.at(-1);
        if (previous === undefined || !startsAtClosingLine(text, atom.start)) {
            kept.push(atom);
            continue;
        }
        kept.pop();
        kept.push(
            ...cutBeforeLastLine(text, previous),
            ...cutAfterClosingLines(text, atom),
        );
    }

    return kept;
}

/** Cuts an atom before its last line that does not close a block, and before each closing line after it. */
function cutBeforeLastLine(text: string, atom: AtomType): AtomType[] {
    const lines = listCodeLines(text, atom);
    let last = lines.length - 1;
    while (last >= 0 && (lines[last]!.blank || lines[last]!.closer)) last -= 1;
    const cuts = lines
        .slice(last + 1)
        .filter((line) => line.closer)
        .map(({ start }) => ({ start, rank: keepTogetherRank }));
    if (last > 0) cuts.unshift({ start: lines[last]!.start, rank: lineRank });

    return cutAtom(text, atom, cuts);
}

/** Cuts an atom that starts at a closing line before each closing line at its start, and after the last of them. */
function cutAfterClosingLines(text: string, atom: AtomType): AtomType[] {
    const cuts: { start: number; rank: number }[] = [];
    let afterBlank = false;
    for (const { start, blank, closer } of listCodeLines(text, atom)) {
        if (closer) cuts.push({ start, rank: keepTogetherRank });
        else if (!blank) {
            cuts.push({ start, rank: afterBlank ? paragraphRank : lineRank });
            break;
        }
        afterBlank = blank;
    }

    return cutAtom(text, { ...atom, rank: keepTogetherRank }, cuts);
}

/** Splits an atom at the cuts that have text before them, which give the rank of the piece they start. */
function cutAtom(
    text: string,
    atom: AtomType,
    cuts: { start: number; rank: number }[],
): AtomType[] {
    const pieces: AtomType[] = [];
    let piece = atom;
    for (const { start, rank } of cuts) {
        if (text.slice(piece.start, start).trim() === "") continue;
        pieces.push({ ...piece, end: start });
        piece = { start, end: atom.end, rank };
    }
    pieces.push(piece);

    return pieces;
}

/** Tells whether the first text at or after `index` is a whole closing line. */
function startsAtClosingLine(text: string, index: number): boolean {
    let start = index;
    while (/\s/.test(text.charAt(start))) start += 1;
    let before = start - 1;
    while (/[^\S\n]/.test(text.charAt(before))) before -= 1;
    if (before >= 0 && text.charAt(before) !== "\n") return false;

    const newline = text.indexOf("\n", start);
    const end = newline === -1 ? text.length : newline;

    return isClosingLine(text.slice(start, end).trim());
}

/**
 * Splits a span before a line with no indentation that follows a blank line.
 * A closing line such as `}` stays with the piece above it.
 * The blank lines stay with the piece before the cut.
 */
function splitBeforeUnindented(text: string, range: RangeType): RangeType[] {
    const lines = listCodeLines(text, range);
    const cuts: number[] = [];
    for (let index = 1; index < lines.length; index += 1) {
        const line = lines[index]!;
        const previous = lines[index - 1]!;
        if (
            !line.blank &&
            !line.closer &&
            line.indent === 0 &&
            previous.blank
        ) {
            cuts.push(line.start);
        }
    }

    return splitAtCuts(range, cuts);
}

/**
 * Splits a span before a line that returns to the smallest indentation of
 * the span. A closing line such as `}` stays with the block above it.
 */
function splitAtIndentReturn(text: string, range: RangeType): RangeType[] {
    const lines = listCodeLines(text, range);
    const content = lines.filter((line) => !line.blank);
    let smallest = Number.POSITIVE_INFINITY;
    for (const line of content) {
        if (line.indent < smallest) smallest = line.indent;
    }
    const cuts: number[] = [];
    let seenContent = false;
    for (const line of lines) {
        if (line.blank) continue;
        if (seenContent && line.indent === smallest && !line.closer) {
            cuts.push(line.start);
        }
        seenContent = true;
    }

    return splitAtCuts(range, cuts);
}

/** Splits `range` at each cut index, keeping the cuts inside the span. */
function splitAtCuts(range: RangeType, cuts: number[]): RangeType[] {
    const pieces: RangeType[] = [];
    let start = range.start;
    for (const cut of cuts) {
        pieces.push({ start, end: cut });
        start = cut;
    }
    pieces.push({ start, end: range.end });

    return pieces;
}

/** Lists the lines of a span, with their indentation and whether they close a block. */
function listCodeLines(text: string, range: RangeType): CodeLineType[] {
    const lines: CodeLineType[] = [];
    let start = range.start;
    while (start < range.end) {
        const newline = text.indexOf("\n", start);
        const end =
            newline === -1 || newline >= range.end ? range.end : newline + 1;
        const line = text.slice(start, end);
        const trimmed = line.trim();
        lines.push({
            start,
            end,
            indent: countIndent(line),
            blank: trimmed === "",
            closer: isClosingLine(trimmed),
        });
        start = end;
    }

    return lines;
}

/** Counts the leading spaces and tabs of a line. */
function countIndent(line: string): number {
    let indent = 0;
    while (indent < line.length) {
        const character = line[indent];
        if (character !== " " && character !== "\t") break;
        indent += 1;
    }

    return indent;
}

/**
 * Tells whether a trimmed line only closes a block, such as `}`, `});` or
 * `]`.
 */
function isClosingLine(trimmed: string): boolean {
    return /^[}\])]+[;,]?$/.test(trimmed);
}
