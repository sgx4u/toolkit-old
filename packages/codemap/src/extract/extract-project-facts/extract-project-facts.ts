import type { CodemapConfigType } from "../../config/load-config/load-config.type.js";
import { createProject } from "../create-project/create-project.js";
import { extractFileFacts } from "../extract-file-facts/extract-file-facts.js";
import type { FileFactsType } from "../extract-file-facts/extract-file-facts.type.js";
import { listSourceFiles } from "../list-source-files/list-source-files.js";
import type { SourceFileEntryType } from "../list-source-files/list-source-files.type.js";
import { findNestDtoIds } from "../nest/find-nest-dto-ids/find-nest-dto-ids.js";

/**
 * Extracts the facts of every source file of every package in the config, in
 * memory.
 * @throws {CodemapConfigError} When a package's tsconfig cannot be read.
 */
export function extractProjectFacts(
    config: CodemapConfigType,
): FileFactsType[] {
    const entries = new Map<string, SourceFileEntryType>();
    for (const sourcePackage of config.packages) {
        const project = createProject({ config, sourcePackage });
        for (const entry of listSourceFiles({
            config,
            sourcePackage,
            project,
        })) {
            if (!entries.has(entry.path)) {
                entries.set(entry.path, entry);
            }
        }
    }

    const sourcePaths: ReadonlySet<string> = new Set(entries.keys());
    // A DTO is known only from the controllers that use it, in any file.
    const nestDtoIds = findNestDtoIds({
        root: config.root,
        sourceFiles: [...entries.values()].map((entry) => entry.sourceFile),
        sourcePaths,
    });

    return [...entries.values()].map((entry) =>
        extractFileFacts({
            root: config.root,
            entry,
            sourcePaths,
            nestDtoIds,
        }),
    );
}
