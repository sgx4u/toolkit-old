import type { SourceFileEntryType } from "./list-source-files.type.js";
import path from "node:path";
import type { Project, SourceFile } from "ts-morph";
import type {
    CodemapConfigType,
    ResolvedPackageType,
} from "../../config/load-config/load-config.type.js";
import { toRepoPath } from "../to-repo-path/to-repo-path.js";
import { compareCodeUnits } from "../../utils/compare-code-units.util.js";
import { isInNodeModules } from "../../utils/is-in-node-modules.util.js";

/** Lists the source files one package contributes to the map, sorted by repository path. */
export function listSourceFiles(options: {
    config: CodemapConfigType;
    sourcePackage: ResolvedPackageType;
    project: Project;
}): SourceFileEntryType[] {
    const { config, sourcePackage, project } = options;
    const escapedBase = escapeGlob(
        sourcePackage.directory.split(path.sep).join("/"),
    );
    const patterns = [
        ...config.include.map((glob) => path.posix.join(escapedBase, glob)),
        ...config.exclude.map(
            (glob) => `!${path.posix.join(escapedBase, glob)}`,
        ),
    ];

    const entries = new Map<string, SourceFile>();
    for (const sourceFile of project.addSourceFilesAtPaths(patterns)) {
        if (sourceFile.isDeclarationFile()) {
            continue;
        }
        const repoPath = toRepoPath({
            root: config.root,
            filePath: sourceFile.getFilePath(),
        });
        if (repoPath !== undefined && !isInNodeModules(repoPath)) {
            entries.set(repoPath, sourceFile);
        }
    }

    const packagePath = toRepoPath({
        root: config.root,
        filePath: sourcePackage.directory,
    });

    return [...entries.keys()].sort(compareCodeUnits).map((repoPath) => {
        const entry: SourceFileEntryType = {
            path: repoPath,
            sourceFile: entries.get(repoPath) as SourceFile,
        };
        if (packagePath !== undefined) {
            entry.packagePath = packagePath;
        }
        return entry;
    });
}

/**
 * Puts each character picomatch (the matcher ts-morph uses) reads as glob
 * syntax in a folder name into a character class, such as `(` to `[(]`, so the
 * name matches only itself.
 */
function escapeGlob(directory: string): string {
    return directory.replace(/[()[\]{}*?]/g, "[$&]");
}
