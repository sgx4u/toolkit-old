import { Node, ts } from "ts-morph";
import type { StringLiteral } from "ts-morph";
import { compareCodeUnits } from "../../utils/compare-code-units.util.js";
import type { SourceFileEntryType } from "../list-source-files/list-source-files.type.js";
import { toMappedFilePath } from "../to-mapped-file-path/to-mapped-file-path.js";

/** The extensions of a file that is not code. */
const ASSET_EXTENSIONS =
    "css|scss|sass|less|svg|png|jpe?g|gif|webp|avif|ico|json|woff2?|ttf|otf|eot|md|mdx|txt|html|ya?ml|csv|pdf|mp3|mp4|webm|wasm|node|graphql|vue|svelte|astro";

/**
 * A subpath that names a file that is not code, such as `./theme.css`. A dot
 * alone does not make one: `./user.service` is code.
 */
const ASSET = new RegExp(`\\.(?:${ASSET_EXTENSIONS})$`, "u");

/** A file an alias import may name that is not code, or any `?query`. */
const ALIAS_ASSET = new RegExp(`\\.(?:${ASSET_EXTENSIONS})$|\\?`, "u");

/** How many unresolved alias imports the warning names. */
const NAMED_ALIAS_COUNT = 3;

/**
 * Warns of each import of a configured package that does not reach a file on
 * the map, once per specifier, because nothing links the two packages there.
 * One more warning counts the imports that match a tsconfig `paths` alias and
 * resolve to no file.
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

    const warnings = [...importers.keys()]
        .sort(compareCodeUnits)
        .map((specifier) => {
            const [first, ...others] = importers.get(specifier) as Set<string>;
            const more =
                others.length === 0 ? "" : ` and ${others.length} more`;
            return `the import "${specifier}" does not reach a mapped file, so no use through it is listed (imported by ${first}${more})`;
        });
    return [...warnings, ...findUnresolvedAliases(entries, packageNames)];
}

/** One warning for the alias imports that resolve to no file, or none. */
function findUnresolvedAliases(
    entries: readonly SourceFileEntryType[],
    packageNames: readonly string[],
): string[] {
    const unresolved = new Set<string>();
    for (const { sourceFile } of entries) {
        const options = sourceFile.getProject().compilerOptions.get();
        // `*` alone matches every import, so it says nothing about an alias.
        const aliases = Object.keys(options.paths ?? {}).filter(
            (pattern) => pattern !== "*",
        );
        for (const literal of sourceFile.getImportStringLiterals()) {
            const specifier = literal.getLiteralValue();
            if (
                !specifier.startsWith(".") &&
                !ALIAS_ASSET.test(specifier) &&
                aliases.some((alias) => matchesAlias(specifier, alias)) &&
                !packageNames.some(
                    (name) =>
                        specifier === name || specifier.startsWith(`${name}/`),
                ) &&
                ts.resolveModuleName(
                    specifier,
                    sourceFile.getFilePath(),
                    options,
                    ts.sys,
                ).resolvedModule === undefined
            ) {
                unresolved.add(specifier);
            }
        }
    }
    if (unresolved.size === 0) {
        return [];
    }
    const sorted = [...unresolved].sort(compareCodeUnits);
    const named = sorted
        .slice(0, NAMED_ALIAS_COUNT)
        .map((specifier) => `"${specifier}"`)
        .join(", ");
    const more =
        sorted.length > NAMED_ALIAS_COUNT
            ? ` and ${sorted.length - NAMED_ALIAS_COUNT} more`
            : "";
    const count =
        sorted.length === 1
            ? "1 import matches"
            : `${sorted.length} imports match`;
    return [
        `${count} a tsconfig path alias but no file, so no use through an alias like this is listed: ${named}${more}`,
    ];
}

/** Whether a specifier fits a `paths` pattern, which holds at most one `*`. */
function matchesAlias(specifier: string, pattern: string): boolean {
    const [prefix = "", suffix] = pattern.split("*");
    return suffix === undefined
        ? specifier === pattern
        : specifier.length >= prefix.length + suffix.length &&
              specifier.startsWith(prefix) &&
              specifier.endsWith(suffix);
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
