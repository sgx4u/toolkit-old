import {
    findFittingStart,
    listCharacters,
    packAtoms,
    paragraphRank,
    sentenceRank,
    type AtomType,
} from "../utils/atoms.util.js";
import { readChunkOptions } from "../utils/chunk-options.util.js";
import { findLastFit } from "../utils/last-fit.util.js";
import type { RangeType } from "../utils/range.util.js";
import type {
    ChunkTableArgumentsType,
    TableChunkType,
} from "./chunk-table.type.js";

/** A written row, or a part of one, and the data row it comes from. */
type RowAtomType = AtomType & {
    row: number;
};

/**
 * Splits tabular data into chunks of at most `maxTokens` tokens, each with
 * the header.
 *
 * The table is `rows`, whose first row is the header unless `header` is
 * given, or `text` as delimited text. An empty table, or one with a header
 * and no data rows, gives `[]`. Each chunk is written as a Markdown table or
 * as CSV, chosen by `format`. A short row is filled with empty cells, so every
 * chunk has the same columns. `start` and `end` are indexes of data rows,
 * counting from 0, and `end` is exclusive. With `overlapTokens` above 0, a
 * chunk starts by repeating whole data rows from the end of the chunk before
 * it. The input is not changed.
 *
 * A data row that does not fit with the header is written as several rows with
 * the same columns. Each holds the part of the cells that fits, cut between
 * sentences or words where it can be, and the cells already written are empty.
 * The parts of a cell join back to that cell.
 *
 * @returns The chunks, in the order of the rows.
 * @throws {@link RangeError} When `maxTokens` is not a positive integer.
 * @throws {@link RangeError} When `overlapTokens` is not a non-negative integer below `maxTokens`.
 * @throws {@link RangeError} When `delimiter` is empty, or holds a quote or a line break.
 * @throws {@link RangeError} When the header with one character of a row counts more than `maxTokens`.
 * @example
 * chunkTable({
 *     rows: [
 *         ["name", "n"],
 *         ["a", "1"],
 *         ["b", "2"],
 *         ["c", "3"],
 *     ],
 *     maxTokens: 40,
 *     overlapTokens: 0,
 *     countTokens: (text) => text.length,
 * })
 * // [{ text: "| name | n |\n| --- | --- |\n| a | 1 |", start: 0, end: 1, tokenCount: 36 }, ...]
 * @see {@link chunkMarkdown} Splits a Markdown document, and repeats a table header when a table is split.
 * @see {@link chunkText} Splits plain text, which has no rows.
 */
export function chunkTable(input: ChunkTableArgumentsType): TableChunkType[] {
    const { delimiter = ",", format = "markdown" } = input;
    if (!/^[^"\r\n]+$/.test(delimiter)) {
        throw new RangeError(
            `chunkTable: delimiter must be one or more characters without a quote or a line break, received ${JSON.stringify(delimiter)}`,
        );
    }

    const { maxTokens, overlapTokens, countTokens, locale } = readChunkOptions(
        "chunkTable",
        input,
    );
    const { header, data } = readTable(input, delimiter);
    if (data.length === 0) return [];

    const width = data.reduce(
        (widest, row) => Math.max(widest, row.length),
        header.length,
    );
    const writeRow = (cells: readonly string[]): string => {
        const filled = Array.from(
            { length: width },
            (_, index) => cells[index] ?? "",
        );

        return format === "csv"
            ? filled
                  .map((cell) => writeCsvCell(cell, delimiter))
                  .join(delimiter)
            : `| ${filled.map(writeMarkdownCell).join(" | ")} |`;
    };
    const head =
        format === "csv"
            ? writeRow(header)
            : `${writeRow(header)}\n|${" --- |".repeat(width)}`;
    const writeChunk = (body: string): string => `${head}\n${body}`;
    const rowFits = (cells: readonly string[]): boolean =>
        countTokens(writeChunk(writeRow(cells))) <= maxTokens;

    let body = "";
    const atoms: RowAtomType[] = [];
    for (const [row, cells] of data.entries()) {
        const parts = rowFits(cells)
            ? [cells]
            : splitRow({ cells, rowFits, locale, maxTokens });
        for (const [index, part] of parts.entries()) {
            const start = body.length;
            body += `${writeRow(part)}\n`;
            atoms.push({
                start,
                end: body.length,
                rank: index === 0 ? paragraphRank : sentenceRank - 1,
                row,
            });
        }
    }

    /** The written rows of a span, without the line break after the last one. */
    const readRows = ({ start, end }: RangeType): string =>
        body.slice(start, end - 1);
    const ranges = packAtoms({
        atoms,
        fits: (range) => countTokens(writeChunk(readRows(range))) <= maxTokens,
        overlapFits: (range) => countTokens(readRows(range)) <= overlapTokens,
    });

    const rowByStart = new Map(atoms.map(({ start, row }) => [start, row]));
    const rowByEnd = new Map(atoms.map(({ end, row }) => [end, row]));

    return ranges.map((range) => {
        const text = writeChunk(readRows(range));

        return {
            text,
            start: rowByStart.get(range.start)!,
            end: rowByEnd.get(range.end)! + 1,
            tokenCount: countTokens(text),
        };
    });
}

/** Reads the header and the data rows from `rows` or from delimited `text`. */
function readTable(
    { rows, header, text }: ChunkTableArgumentsType,
    delimiter: string,
): {
    header: readonly string[];
    data: readonly (readonly string[])[];
} {
    const table = rows ?? parseDelimited(text, delimiter);
    if (header !== undefined) return { header, data: table };

    return { header: table[0] ?? [], data: table.slice(1) };
}

/**
 * Parses delimited text. A quoted field may hold the delimiter, a quote
 * written twice, and a line break. A blank line gives no row.
 */
function parseDelimited(text: string, delimiter: string): string[][] {
    const source = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
    const rows: string[][] = [];
    let row: string[] = [];
    let field = "";
    let index = 0;
    let quoted = false;

    while (index < source.length) {
        const character = source[index]!;
        if (quoted) {
            if (character === '"') {
                if (source[index + 1] === '"') {
                    field += '"';
                    index += 2;
                    continue;
                }
                quoted = false;
                index += 1;
                continue;
            }
            field += character;
            index += 1;
            continue;
        }
        if (character === '"' && field === "") {
            quoted = true;
            index += 1;
            continue;
        }
        if (source.startsWith(delimiter, index)) {
            row.push(field);
            field = "";
            index += delimiter.length;
            continue;
        }
        if (character === "\n" || character === "\r") {
            endRow();
            index += character === "\r" && source[index + 1] === "\n" ? 2 : 1;
            continue;
        }
        field += character;
        index += 1;
    }
    endRow();

    return rows;

    /** Ends the row being read, and drops it when its line was blank. */
    function endRow(): void {
        if (row.length > 0 || field !== "") rows.push([...row, field]);
        row = [];
        field = "";
    }
}

/**
 * Splits a row that does not fit into rows that do. Each cell is written in the
 * same column as before, and a cell that does not fit goes on in the next row.
 *
 * @throws {@link RangeError} When not even one character fits in a row of its own.
 */
function splitRow({
    cells,
    rowFits,
    locale,
    maxTokens,
}: {
    cells: readonly string[];
    rowFits: (cells: readonly string[]) => boolean;
    locale: string;
    maxTokens: number;
}): string[][] {
    const parts: string[][] = [];
    let part: string[] = cells.map(() => "");
    let isEmpty = true;

    for (const [column, cell] of cells.entries()) {
        let rest = cell;
        while (rest !== "") {
            const text = rest;
            const place = (end: number): string[] =>
                part.map((written, index) =>
                    index === column ? text.slice(0, end) : written,
                );
            let end = rowFits(place(text.length))
                ? text.length
                : findFittingStart({
                      text,
                      locale,
                      // A word that does not fit here may fit whole in the next row.
                      wholeWords: !isEmpty,
                      fits: (index) => rowFits(place(index)),
                  });
            // A long run of whitespace has no word to cut at, so it is cut by
            // characters.
            if (end === 0 && isEmpty) {
                const characters = listCharacters(text, locale);
                const count = findLastFit(0, characters.length, (candidate) =>
                    rowFits(place(characters[candidate - 1]!.end)),
                );
                end = characters[count - 1]?.end ?? 0;
                if (end === 0) throw createSizeError();
            }
            if (end > 0) {
                part = place(end);
                isEmpty = false;
                rest = text.slice(end);
            }
            if (rest !== "") {
                parts.push(part);
                part = cells.map(() => "");
                isEmpty = true;
            }
        }
    }
    if (parts.length === 0 && !rowFits(part)) throw createSizeError();
    if (parts.length === 0 || !isEmpty) parts.push(part);

    return parts;

    /** Makes the error for a header that leaves no room for a row. */
    function createSizeError(): RangeError {
        return new RangeError(
            `chunkTable: maxTokens must be at least the token count of the header with one character of a row, received ${maxTokens}`,
        );
    }
}

/** Escapes a Markdown cell so a pipe or a line break does not split the row. */
function writeMarkdownCell(cell: string): string {
    // The backslashes before a `|` are doubled, so they stay part of the cell.
    return cell
        .replaceAll(/(\\*)\|/g, "$1$1\\|")
        .replaceAll(/\r\n|\r|\n/g, " ");
}

/** Writes one CSV cell, quoted when it holds the delimiter, a quote or a line break. */
function writeCsvCell(cell: string, delimiter: string): string {
    const needsQuotes = cell.includes(delimiter) || /["\r\n]/.test(cell);

    return needsQuotes ? `"${cell.replaceAll('"', '""')}"` : cell;
}
