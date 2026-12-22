import { Node } from "ts-morph";
import type { StringLiteral } from "ts-morph";
import { compareCodeUnits } from "../../utils/compare-code-units.util.js";
import type { SourceFileEntryType } from "../list-source-files/list-source-files.type.js";
import { toMappedFilePath } from "../to-mapped-file-path/to-mapped-file-path.js";

/** A subpath that ends in an extension of no script, such as `./theme.css`. */
const ASSET = /\.(?![cm]?[jt]sx?$)\w+$/u;

/**
 * Warns of each import of a configured package that does not reach a file on
 * the map, once per specifier, because nothing links the two packages there.
 */
export function findUnmappedImports(options: {
    root: string;
    entries: readonly SourceFileEntryType[];
    sourcePaths: ReadonlySet<string>;
    packageNames: readonly string[];
}): string[] {
    const { root, entries, sourcePaths, packageNames } = options;
    const importers = new Map<string, Set<string>>();

    for (const { path: filePath, sourceFile } of entries) {
        for (const literal of sourceFile.getImportStringLiterals()) {
            const specifier = literal.getLiteralValue();
            const name = packageNames.find(
                (candidate) =>
                    specifier === candidate ||
                    specifier.startsWith(`${candidate}/`),
            );
            if (
                name === undefined ||
                ASSET.test(specifier.slice(name.length)) ||
                reachesMap({ root, literal, sourcePaths })
            ) {
                continue;
            }
            const files = importers.get(specifier) ?? new Set();
            importers.set(specifier, files.add(filePath));
        }
    }

    return [...importers.keys()].sort(compareCodeUnits).map((specifier) => {
        const [first, ...others] = importers.get(specifier) as Set<string>;
        const more = others.length === 0 ? "" : ` and ${others.length} more`;
        return `the import "${specifier}" does not reach a mapped file, so no use through it is listed (imported by ${first}${more})`;
    });
}

function reachesMap(options: {
    root: string;
    literal: StringLiteral;
    sourcePaths: ReadonlySet<string>;
}): boolean {
    const { root, literal, sourcePaths } = options;
    const target = literal.getSymbol()?.getDeclarations()[0];
    return (
        Node.isSourceFile(target) &&
        toMappedFilePath({ root, sourceFile: target, sourcePaths }) !==
            undefined
    );
}
