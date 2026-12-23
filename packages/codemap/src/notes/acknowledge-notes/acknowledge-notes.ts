import { writeFile } from "node:fs/promises";
import type { CodemapConfigType } from "../../config/load-config/load-config.type.js";
import { extractProjectFacts } from "../../extract/extract-project-facts/extract-project-facts.js";
import { findNodeId } from "../../query/find-node-id/find-node-id.js";
import { compareCodeUnits } from "../../utils/compare-code-units.util.js";
import { toNoteText } from "../../utils/note-text.util.js";
import { shortHash } from "../../utils/short-hash.util.js";
import { findEditedEntries } from "../find-edited-entries/find-edited-entries.js";
import {
    parseNotesTexts,
    readNotesTexts,
    toNotesAbsolutePath,
} from "../read-notes-directory/read-notes-directory.js";
import { stampReviewed } from "../stamp-reviewed/stamp-reviewed.js";
import type { NoteEntryType } from "../read-notes-file/read-notes-file.type.js";
import type { ReviewedHashesType } from "../stamp-reviewed/stamp-reviewed.type.js";
import { toNotesRelativePath } from "../to-notes-file-path/to-notes-file-path.js";
import type {
    AcknowledgeNotesResultType,
    NotesSelectionType,
} from "./acknowledge-notes.type.js";

/** A note on a file or declaration that still exists, with the hashes it should carry. */
type StampTargetType = {
    /** The notes file, relative to `out.notes`. */
    relativePath: string;

    /** The entry inside that file: a node id, or `file`. */
    entryKey: string;
    summary: string;
    hashes: ReviewedHashesType;

    /** Whether the code changed since the note's review and its words did not. */
    isOutdated: boolean;
};

/**
 * Stamps notes as reviewed: sets their `reviewed` hashes to the current code's,
 * which is what stops `check` from calling them stale. A named id may also be a
 * path from `cwd`. Of the edited notes, one whose code changed since its review
 * while its words did not is skipped: the edit that `git` sees was made for the
 * older code.
 * @throws {CodemapConfigError} When a package's tsconfig cannot be read.
 * @throws {CodemapNotesError} When a notes file is not YAML or not a notes file.
 */
export async function acknowledgeNotes(options: {
    config: CodemapConfigType;
    configDirectory: string;
    selection: NotesSelectionType;
    cwd: string;
}): Promise<AcknowledgeNotesResultType> {
    const { config, configDirectory, selection, cwd } = options;
    const notesDirectory = config.out.notes;
    const texts = await readNotesTexts(notesDirectory);
    const notes = parseNotesTexts({ notesDirectory, texts }).filter(
        (notesFile) => notesFile.kind === "file",
    );

    const editedIds = await findEditedEntries({
        configDirectory,
        notesDirectory,
        notes,
        texts,
    });

    if (selection.kind === "edited" && editedIds === undefined) {
        return { kind: "no-repository" };
    }

    const notesByFile = new Map(
        notes.map((notesFile) => [notesFile.file, notesFile]),
    );

    const targets = new Map<string, StampTargetType>();
    for (const { file, fileHash, nodes } of extractProjectFacts(config)) {
        const notesFile = notesByFile.get(file);
        const relativePath = toNotesRelativePath({ kind: "file", file });
        for (const node of nodes) {
            const isFile = node.kind === "file";
            const entry = isFile
                ? notesFile?.fileEntry
                : notesFile?.nodes.get(node.id);
            if (entry !== undefined) {
                targets.set(node.id, {
                    relativePath,
                    entryKey: isFile ? "file" : node.id,
                    summary: entry.summary,
                    ...compareReview(
                        entry,
                        isFile
                            ? [["file", fileHash]]
                            : [
                                  ["body", node.bodyHash],
                                  ["facts", node.factsHash],
                              ],
                    ),
                });
            }
        }
    }

    const noted = new Set(targets.keys());
    const toId = (name: string): string =>
        findNodeId({ name, ids: noted, root: config.root, cwd }).id ?? name;

    const selected =
        selection.kind === "ids"
            ? [...new Set(selection.ids.map(toId))].sort(compareCodeUnits)
            : [...(editedIds ?? [])]
                  // An edited note on code that is gone is an orphan; `check` reports it.
                  .filter((id) => targets.has(id))
                  .sort(compareCodeUnits);

    const unknown = selected.filter((id) => !targets.has(id));
    if (unknown.length > 0) {
        return { kind: "unknown", ids: unknown };
    }

    const result = {
        kind: "acknowledged" as const,
        edited: [] as string[],
        unedited: [] as string[],
        empty: [] as string[],
        skipped: [] as string[],
    };

    const hashesByFile = new Map<string, Map<string, ReviewedHashesType>>();
    for (const id of selected) {
        const target = targets.get(id);
        if (target === undefined) {
            continue;
        }
        if (target.summary.trim() === "") {
            result.empty.push(id);
            continue;
        }
        if (selection.kind === "edited" && target.isOutdated) {
            result.skipped.push(id);
            continue;
        }
        result[editedIds?.has(id) === true ? "edited" : "unedited"].push(id);
        const fileHashes = hashesByFile.get(target.relativePath) ?? new Map();
        fileHashes.set(target.entryKey, target.hashes);
        hashesByFile.set(target.relativePath, fileHashes);
    }

    for (const [relativePath, hashes] of hashesByFile) {
        const text = texts.get(relativePath) ?? "";
        const notesFilePath = toNotesAbsolutePath(notesDirectory, relativePath);
        const stamped = stampReviewed({ text, notesFilePath, hashes });
        if (stamped !== text) {
            await writeFile(notesFilePath, stamped);
        }
    }

    return result;
}

/**
 * The hashes a note should carry, the code's and then its own words', and
 * whether it is outdated. A note reviewed without a hash of its words never is.
 */
function compareReview(
    entry: NoteEntryType,
    codeHashes: ReviewedHashesType,
): Pick<StampTargetType, "hashes" | "isOutdated"> {
    const textHash = shortHash(toNoteText(entry));
    const isCodeChanged = codeHashes.some(([key, hash]) => {
        const reviewed = entry.reviewed[key];
        return reviewed !== undefined && reviewed !== hash;
    });
    return {
        hashes: [...codeHashes, ["text", textHash]],
        isOutdated: isCodeChanged && entry.reviewed.text === textHash,
    };
}
