import { isMap, isScalar } from "yaml";
import type { Pair, Scalar, YAMLMap } from "yaml";
import { NOTES_SCHEMA_VERSION } from "../../constants/notes.constants.js";
import { compareCodeUnits } from "../../utils/compare-code-units.util.js";
import {
    endOfMap,
    findPair,
    keyStart,
    lineEnd,
    lineStart,
    parseNotesDocument,
} from "../../utils/notes-document.util.js";
import {
    detectLineEnding,
    withLineEnding,
} from "../../utils/line-ending.util.js";
import { CodemapNotesError } from "../codemap-notes-error/codemap-notes-error.js";
import type { NotesTargetType } from "../to-notes-file-path/to-notes-file-path.type.js";

/** The indent of one level in a notes file, as Prettier writes YAML here. */
const INDENT = "    ";

/**
 * A piece of text to put into the file at an offset of the original text, in
 * place of what is there up to `end`.
 */
type InsertionType = { offset: number; end?: number; text: string };

/**
 * The text of a notes file with a stub added for every note it lacks, or
 * `undefined` when nothing needs adding.
 * @throws {CodemapNotesError} When the current text is not YAML, not a mapping, or keeps `nodes` in a form stubs cannot be added to.
 */
export function addNoteStubs(options: {
    text: string | undefined;
    notesFilePath: string;
    target: NotesTargetType;
    fileStub?: boolean;
    nodeIds?: readonly string[];
}): string | undefined {
    const {
        text,
        notesFilePath,
        target,
        fileStub = false,
        nodeIds = [],
    } = options;
    const schemaLine = `schema: ${NOTES_SCHEMA_VERSION}\n`;
    if (target.kind !== "file") {
        return text === undefined
            ? `${schemaLine}summary:\nrules: []\n`
            : undefined;
    }

    const ids = [...new Set(nodeIds)].sort(compareCodeUnits);
    if (text === undefined) {
        if (!fileStub && ids.length === 0) {
            return undefined;
        }
        const fileText = fileStub ? `file:\n${INDENT}summary:\n` : "";
        const nodesText =
            ids.length === 0
                ? ""
                : `nodes:\n${ids.map((id) => nodeStub(id, INDENT)).join("")}`;
        return `${schemaLine}${fileText}${nodesText}`;
    }

    const document = parseNotesDocument(text, notesFilePath);
    const root = document.contents as YAMLMap;
    const nodesPair = findPair(root, "nodes");
    const insertions: InsertionType[] = [];

    if (fileStub && findPair(root, "file") === undefined) {
        insertions.push({
            offset:
                nodesPair === undefined
                    ? endOfText(text)
                    : blockStart(text, keyStart(nodesPair)),
            text: `file:\n${INDENT}summary:\n`,
        });
    }

    insertions.push(...nodeInsertions({ text, notesFilePath, nodesPair, ids }));
    if (insertions.length === 0) {
        return undefined;
    }

    const lineEnding = detectLineEnding(text);
    let result = text.endsWith("\n") ? text : `${text}${lineEnding}`;

    // Later offsets first, so earlier offsets still point at the same text;
    // at one offset, the last planned first, so they read in planned order.
    const ordered = insertions
        .map((insertion, index) => ({
            ...insertion,
            // Past the text means after the line ending just added.
            offset:
                insertion.offset > text.length
                    ? result.length
                    : insertion.offset,
            index,
        }))
        .sort(
            (left, right) =>
                right.offset - left.offset || right.index - left.index,
        );

    for (const insertion of ordered) {
        result =
            result.slice(0, insertion.offset) +
            withLineEnding(insertion.text, lineEnding) +
            result.slice(insertion.end ?? insertion.offset);
    }

    return result;
}

function nodeInsertions(options: {
    text: string;
    notesFilePath: string;
    nodesPair: Pair | undefined;
    ids: readonly string[];
}): InsertionType[] {
    const { text, notesFilePath, nodesPair, ids } = options;
    if (nodesPair === undefined) {
        const missing = ids.map((id) => nodeStub(id, INDENT)).join("");
        return missing === ""
            ? []
            : [{ offset: endOfText(text), text: `nodes:\n${missing}` }];
    }

    const nodes = nodesPair.value;
    const missing = ids.filter((id) => !(isMap(nodes) && nodes.has(id)));
    if (missing.length === 0) {
        return [];
    }
    if (isScalar(nodes) && isEmptyValue(nodes)) {
        // `nodes:` with no value: the stubs become its block mapping, and a
        // `~` or `null` written there goes.
        const [start, end] = nodes.range as [number, number, number];
        const afterColon = text.slice(0, start).trimEnd().length;
        return [
            {
                offset: lineEnd(text, keyStart(nodesPair)),
                text: missing.map((id) => nodeStub(id, INDENT)).join(""),
            },
            ...(start === end ? [] : [{ offset: afterColon, end, text: "" }]),
        ];
    }

    if (isMap(nodes) && nodes.flow === true && nodes.items.length === 0) {
        // `nodes: {}`: the braces go and the stubs become its block mapping.
        const [start, end] = nodes.range as [number, number, number];
        return [
            {
                offset: lineEnd(text, end - 1),
                text: missing.map((id) => nodeStub(id, INDENT)).join(""),
            },
            { offset: text.slice(0, start).trimEnd().length, end, text: "" },
        ];
    }

    if (!isMap(nodes) || nodes.flow === true) {
        throw new CodemapNotesError(
            `${notesFilePath} is not a notes file: "nodes" must be a block mapping of node ids.`,
            notesFilePath,
        );
    }

    const existing = nodes.items.filter((pair) => isScalar(pair.key));
    const firstKey = existing[0];
    const indent =
        firstKey === undefined
            ? INDENT
            : " ".repeat(
                  keyStart(firstKey) - lineStart(text, keyStart(firstKey)),
              );

    const insertions: InsertionType[] = [];
    for (const id of missing) {
        const next = existing.find(
            (pair) =>
                compareCodeUnits(
                    String((pair.key as { value: unknown }).value),
                    id,
                ) > 0,
        );
        insertions.push({
            offset:
                next === undefined
                    ? endOfMap(text, nodes)
                    : blockStart(text, keyStart(next)),
            text: nodeStub(id, indent),
        });
    }

    return insertions;
}

function nodeStub(id: string, indent: string): string {
    const inner = indent + INDENT;
    // JSON's double-quoted strings are valid YAML double-quoted scalars.
    return `${indent}${JSON.stringify(id)}:\n${inner}summary:\n${inner}inputs: {}\n${inner}outputs:\n${inner}rules: []\n`;
}

/** Whether a value of `nodes` says nothing: left out, `~` or `null`. */
function isEmptyValue(scalar: Scalar): boolean {
    return (
        scalar.value === "" ||
        scalar.value === null ||
        (scalar.type === "PLAIN" &&
            /^(~|null|Null|NULL)$/u.test(String(scalar.value)))
    );
}

/** The start of the line holding `offset`, moved up over the comment lines right above it. */
function blockStart(text: string, offset: number): number {
    let start = lineStart(text, offset);
    while (start > 0) {
        const previousStart = lineStart(text, start - 1);
        if (!text.slice(previousStart, start).trimStart().startsWith("#")) {
            break;
        }
        start = previousStart;
    }
    return start;
}

/** Where text goes at the end of the file, after its final newline. */
function endOfText(text: string): number {
    return text.endsWith("\n") ? text.length : text.length + 1;
}
