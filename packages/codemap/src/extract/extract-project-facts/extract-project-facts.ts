import { CodemapConfigError } from "../../config/codemap-config-error/codemap-config-error.js";
import type { CodemapConfigType } from "../../config/load-config/load-config.type.js";
import { orderDeclaredTypes } from "../order-declared-types/order-declared-types.js";
import { createProject } from "../create-project/create-project.js";
import { extractFileFacts } from "../extract-file-facts/extract-file-facts.js";
import type { FileFactsType } from "../extract-file-facts/extract-file-facts.type.js";
import { listSourceFiles } from "../list-source-files/list-source-files.js";
import type { SourceFileEntryType } from "../list-source-files/list-source-files.type.js";
import { findNestDtoIds } from "../nest/find-nest-dto-ids/find-nest-dto-ids.js";
import { findUnmappedImports } from "../find-unmapped-imports/find-unmapped-imports.js";
import { readPackagePaths } from "../read-package-paths/read-package-paths.js";

/**
 * Extracts the facts of every source file of every package in the config, in
 * memory. An import of one package from another is read from its source, and
 * `warn` is told of one that reaches no file on the map.
 * @throws {CodemapConfigError} When a package's tsconfig cannot be read, or `include` matches no source file in any package.
 */
export function extractProjectFacts(
    config: CodemapConfigType,
    warn?: (message: string) => void,
): FileFactsType[] {
    const { packageNames, paths } = readPackagePaths(config);
    const entries = new Map<string, SourceFileEntryType>();
    for (const sourcePackage of config.packages) {
        const project = createProject({
            config,
            sourcePackage,
            packagePaths: paths,
        });
        const listed = listSourceFiles({ config, sourcePackage, project });
        orderDeclaredTypes(project);
        for (const entry of listed) {
            if (!entries.has(entry.path)) {
                entries.set(entry.path, entry);
            }
        }
    }

    // Without this, a wrong folder would remove every facts file.
    if (entries.size === 0) {
        const message = "matches no source file in any package";
        throw new CodemapConfigError(
            `Config ${config.configPath} is invalid:\n  include: ${message}`,
            {
                configPath: config.configPath,
                issues: [{ path: "include", message }],
            },
        );
    }

    const sourcePaths: ReadonlySet<string> = new Set(entries.keys());
    for (const message of findUnmappedImports({
        root: config.root,
        entries: [...entries.values()],
        sourcePaths,
        packageNames,
    })) {
        warn?.(message);
    }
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
