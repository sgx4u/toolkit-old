import { isMap, isScalar } from "yaml";
import type { Pair, YAMLMap } from "yaml";
import {
    endOfMap,
    findPair,
    keyStart,
    lineStart,
    parseNotesDocument,
} from "../../utils/notes-document.util.js";
import { detectLineEnding } from "../../utils/line-ending.util.js";
import { CodemapNotesError } from "../codemap-notes-error/codemap-notes-error.js";
import type { ReviewedHashesType } from "./stamp-reviewed.type.js";

/** The indent of one level in a notes file, as `update` writes it. */
const INDENT = "    ";

/** A stretch of the original text and what replaces it. */
type ReplacementType = { start: number; end: number; text: string };

/**
 * The text of a source file's notes with the `reviewed` hashes of some entries
 * set.
 * @throws {CodemapNotesError} When an entry is missing or is not a mapping.
 */
export function stampReviewed(options: {
    text: string;
    notesFilePath: string;
    hashes: ReadonlyMap<string, ReviewedHashesType>;
}): string {
    const { text, notesFilePath, hashes } = options;
    const root = parseNotesDocument(text, notesFilePath).contents as YAMLMap;
    const nodes = findPair(root, "nodes")?.value;

    const replacements = [...hashes].flatMap(([id, entryHashes]) => {
        const entry =
            id === "file"
                ? findPair(root, "file")?.value
                : isMap(nodes)
                  ? findPair(nodes, id)?.value
                  : undefined;
        if (!isMap(entry)) {
            throw new CodemapNotesError(
                `${notesFilePath} has no note to stamp for "${id}".`,
                notesFilePath,
            );
        }
        return replaceReviewed(text, entry, entryHashes);
    });

    // From the end, so earlier offsets still point at the same text.
    let result = text;
    for (const { start, end, text: replacement } of replacements.sort(
        (left, right) => right.start - left.start,
    )) {
        result = result.slice(0, start) + replacement + result.slice(end);
    }
    return result;
}

function replaceReviewed(
    text: string,
    entry: YAMLMap,
    hashes: ReviewedHashesType,
): ReplacementType[] {
    const reviewed = findPair(entry, "reviewed");
    if (reviewed === undefined) {
        return [insertReviewed(text, entry, hashes)];
    }

    const value = reviewed.value;
    if (isMap(value)) {
        const scalars = hashes.map(
            ([key, hash]) => [findPair(value, key)?.value, hash] as const,
        );
        if (
            scalars.every(([scalar]) => isScalar(scalar) && scalar.value !== "")
        ) {
            return scalars.flatMap(([scalar, hash]) => {
                const { value: current, range } = scalar as {
                    value: unknown;
                    range: [number, number, number];
                };
                return current === hash
                    ? []
                    : [
                          {
                              start: range[0],
                              end: range[1],
                              text: formatHash(hash),
                          },
                      ];
            });
        }
    }

    const start = keyEnd(reviewed);
    const valueRange = (value as { range?: [number, number, number] } | null)
        ?.range;
    // An empty value has no text of its own; its range starts after the colon.
    const valueText = text.slice(start, valueRange?.[1] ?? start);
    const end = start + Math.max(valueText.trimEnd().length, 1);
    const written =
        entry.flow === true
            ? ` ${toFlowMap(hashes)}`
            : toBlockLines({
                  hashes,
                  indent: readIndent(text, keyStart(reviewed)),
                  newline: detectLineEnding(text),
              });
    return [{ start, end, text: `:${written}` }];
}

function insertReviewed(
    text: string,
    entry: YAMLMap,
    hashes: ReviewedHashesType,
): ReplacementType {
    const [firstPair] = entry.items;
    if (entry.flow === true || firstPair === undefined) {
        const lastValue = entry.items.at(-1);
        const offset =
            lastValue === undefined
                ? (entry.range?.[0] ?? 0) + 1
                : pairEnd(lastValue);
        const separator = lastValue === undefined ? " " : ", ";
        return {
            start: offset,
            end: offset,
            text: `${separator}reviewed: ${toFlowMap(hashes)}`,
        };
    }

    const newline = detectLineEnding(text);
    const indent = readIndent(text, keyStart(firstPair));
    const written = `reviewed:${toBlockLines({ hashes, indent, newline })}`;
    const offset = endOfMap(text, entry);
    const isAfterLastLine = offset > text.length;
    return {
        start: Math.min(offset, text.length),
        end: Math.min(offset, text.length),
        text: isAfterLastLine
            ? `${newline}${indent}${written}${newline}`
            : `${indent}${written}${newline}`,
    };
}

function keyEnd(pair: Pair): number {
    return (pair.key as { range: [number, number, number] }).range[1];
}

/** Where a pair's own text ends: after its value, or after its key when it has no value. */
function pairEnd(pair: Pair): number {
    const value = pair.value as { range?: [number, number, number] } | null;
    return value?.range?.[1] ?? keyEnd(pair);
}

/** The text before the key that starts at `offset` on its line. */
function readIndent(text: string, offset: number): string {
    return text.slice(lineStart(text, offset), offset);
}

/**
 * The hashes as the lines under a `reviewed:` indented by `indent`. One line in
 * braces can be wider than a formatter allows, which would rewrite it.
 */
function toBlockLines(options: {
    hashes: ReviewedHashesType;
    indent: string;
    newline: string;
}): string {
    const { hashes, indent, newline } = options;
    return hashes
        .map(
            ([key, hash]) =>
                `${newline}${indent}${INDENT}${key}: ${formatHash(hash)}`,
        )
        .join("");
}

/** The hashes as a mapping in braces, for a note itself written in braces. */
function toFlowMap(hashes: ReviewedHashesType): string {
    return `{ ${hashes.map(([key, hash]) => `${key}: ${formatHash(hash)}`).join(", ")} }`;
}

/**
 * A hash as the notes write it: plain, or quoted when another YAML reader would
 * take it for a number.
 */
function formatHash(hash: string): string {
    return /^\d+(?:e\d+)?$/u.test(hash) ? JSON.stringify(hash) : hash;
}
