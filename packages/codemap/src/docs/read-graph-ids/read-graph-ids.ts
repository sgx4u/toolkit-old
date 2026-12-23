import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { loadConfig } from "../../config/load-config/load-config.js";
import type { FileFactsType } from "../../extract/extract-file-facts/extract-file-facts.type.js";
import { listFactsFiles } from "../../facts/list-facts-files/list-facts-files.js";
import { buildRouteId } from "../../utils/route-id.util.js";
import { listFolders } from "../../notes/list-folders/list-folders.js";
import {
    parseNotesTexts,
    readNotesTexts,
} from "../../notes/read-notes-directory/read-notes-directory.js";
import type { NotesFileType } from "../../notes/read-notes-file/read-notes-file.type.js";
import type { GraphIdsType } from "./read-graph-ids.type.js";

/**
 * Reads every graph id the committed facts and notes hold: the project,
 * packages, folders, files, declarations and routes.
 * @throws {CodemapConfigError} When the config file exists and is not valid.
 * @throws {CodemapNotesError} When a notes file is not valid.
 */
export async function readGraphIds(configPath: string): Promise<GraphIdsType> {
    const config = (await isFile(configPath))
        ? await loadConfig({ configPath })
        : undefined;

    const graphDirectory = path.dirname(configPath);
    const factsDirectory =
        config?.out.facts ?? path.join(graphDirectory, "facts");
    const notesDirectory =
        config?.out.notes ?? path.join(graphDirectory, "notes");
    const packagePaths = config?.packages.map((item) => item.path);

    const files = await readFactsFiles(factsDirectory);
    if (files.length === 0) {
        return { ids: new Set(), factsDirectory, packagePaths };
    }
    const notes = parseNotesTexts({
        notesDirectory,
        texts: await readNotesTexts(notesDirectory),
    });

    return {
        ids: new Set([
            "project:root",
            ...(config?.packages.map((item) => item.id) ?? []),
            ...listFolders(files.map(({ file }) => file)).map(
                (folder) => `dir:${folder}`,
            ),
            ...files.flatMap((facts) =>
                listFileIds(facts, config?.packages ?? []),
            ),
            ...notes.flatMap(listNoteIds),
        ]),
        factsDirectory,
        packagePaths,
    };
}

async function isFile(filePath: string): Promise<boolean> {
    try {
        return (await stat(filePath)).isFile();
    } catch {
        return false;
    }
}

async function readFactsFiles(
    factsDirectory: string,
): Promise<FileFactsType[]> {
    const paths = await listFactsFiles(factsDirectory);
    return Promise.all(
        paths.map(
            async (relativePath) =>
                JSON.parse(
                    await readFile(
                        path.join(factsDirectory, ...relativePath.split("/")),
                        "utf8",
                    ),
                ) as FileFactsType,
        ),
    );
}

function listFileIds(
    { file, nodes }: FileFactsType,
    packages: ReadonlyArray<{ id: string; path: string }>,
): string[] {
    return [
        file,
        ...nodes.flatMap((node) =>
            "http" in node && node.http !== undefined
                ? [
                      node.id,
                      ...[
                          node.http.method,
                          ...(node.http.otherMethods ?? []),
                      ].map((method) =>
                          buildRouteId({
                              method,
                              path: node.http?.path,
                              file,
                              packages,
                          }),
                      ),
                  ]
                : [node.id],
        ),
    ];
}

function listNoteIds(notes: NotesFileType): string[] {
    switch (notes.kind) {
        case "project":
            return notes.packages.map(({ id }) => id);
        case "folder":
            return [`dir:${notes.folder}`];
        case "file":
            return [notes.file, ...notes.nodes.keys()];
    }
}
