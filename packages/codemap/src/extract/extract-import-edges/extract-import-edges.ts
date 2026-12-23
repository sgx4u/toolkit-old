import { Node, SymbolFlags, SyntaxKind } from "ts-morph";
import type {
    CallExpression,
    ExportDeclaration,
    ImportDeclaration,
    ImportTypeNode,
    SourceFile,
} from "ts-morph";
import type { EdgeFactType } from "../extract-file-facts/extract-file-facts.type.js";
import { toMappedFilePath } from "../to-mapped-file-path/to-mapped-file-path.js";

/**
 * Reads a file's `imports` and `reexports` edges to other files on the map,
 * `import("…")` of a written path included, as a value or as a type. An import
 * or re-export is type-only when the whole statement says so, as `import type`
 * does. With `verbatimModuleSyntax` off, it also is when every name it brings
 * in is a type, or says `type`, because TypeScript then erases it.
 */
export function extractImportEdges(options: {
    root: string;
    sourceFile: SourceFile;
    filePath: string;
    sourcePaths?: ReadonlySet<string> | undefined;
}): EdgeFactType[] {
    const { root, sourceFile, filePath, sourcePaths } = options;
    const edges: EdgeFactType[] = [];
    const isVerbatim =
        sourceFile.getProject().compilerOptions.get().verbatimModuleSyntax ===
        true;

    const addEdge = (
        target: SourceFile | undefined,
        rel: "imports" | "reexports",
        flag?: "typeOnly" | "dynamic",
    ): void => {
        const to =
            target === undefined
                ? undefined
                : toMappedFilePath({ root, sourceFile: target, sourcePaths });
        if (to === undefined || to === filePath) {
            return;
        }
        const edge: EdgeFactType = { from: filePath, to, rel };
        if (flag !== undefined) {
            edge[flag] = true;
        }
        edges.push(edge);
    };

    for (const declaration of sourceFile.getImportDeclarations()) {
        addEdge(
            declaration.getModuleSpecifierSourceFile(),
            "imports",
            isTypeOnlyImport(declaration, isVerbatim) ? "typeOnly" : undefined,
        );
    }
    for (const declaration of sourceFile.getExportDeclarations()) {
        if (declaration.hasModuleSpecifier()) {
            addEdge(
                declaration.getModuleSpecifierSourceFile(),
                "reexports",
                isTypeOnlyExport(declaration, isVerbatim)
                    ? "typeOnly"
                    : undefined,
            );
        }
    }
    for (const call of sourceFile.getDescendantsOfKind(
        SyntaxKind.CallExpression,
    )) {
        addEdge(findDynamicImportTarget(call), "imports", "dynamic");
    }
    for (const type of sourceFile.getDescendantsOfKind(SyntaxKind.ImportType)) {
        addEdge(findImportTypeTarget(type), "imports", "typeOnly");
    }

    return edges;
}

function isTypeOnlyImport(
    declaration: ImportDeclaration,
    isVerbatim: boolean,
): boolean {
    // Verbatim output keeps `import {} from "…"` for `{ type Name }`.
    if (declaration.isTypeOnly() || isVerbatim) {
        return declaration.isTypeOnly();
    }
    const defaultImport = declaration.getDefaultImport();
    const names = declaration.getNamedImports();
    return (
        declaration.getNamespaceImport() === undefined &&
        (defaultImport !== undefined || names.length > 0) &&
        (defaultImport === undefined || isTypeName(defaultImport)) &&
        names.every(
            (name) => name.isTypeOnly() || isTypeName(name.getNameNode()),
        )
    );
}

function isTypeOnlyExport(
    declaration: ExportDeclaration,
    isVerbatim: boolean,
): boolean {
    if (declaration.isTypeOnly() || isVerbatim) {
        return declaration.isTypeOnly();
    }
    const names = declaration.getNamedExports();
    return (
        declaration.getNamespaceExport() === undefined &&
        names.length > 0 &&
        names.every(
            (name) => name.isTypeOnly() || isTypeName(name.getNameNode()),
        )
    );
}

/** Whether an imported or re-exported name stands for a type and no value. */
function isTypeName(name: Node): boolean {
    const symbol = name.getSymbol();
    const target = symbol?.getAliasedSymbol() ?? symbol;
    // A name that resolves to nothing has no declaration, so it may be a value.
    return (
        target !== undefined &&
        target.getDeclarations().length > 0 &&
        (target.getFlags() & SymbolFlags.Value) === 0
    );
}

/** The file a type written as `import("…").Name` comes from. */
function findImportTypeTarget(type: ImportTypeNode): SourceFile | undefined {
    const argument = type.getArgument();
    if (!Node.isLiteralTypeNode(argument)) {
        return undefined;
    }
    const declaration = argument.getLiteral().getSymbol()?.getDeclarations()[0];
    return Node.isSourceFile(declaration) ? declaration : undefined;
}

/**
 * The file an `import("…")` loads; `undefined` for any other call, and for a
 * path that is not written as one string.
 */
function findDynamicImportTarget(call: CallExpression): SourceFile | undefined {
    if (call.getExpression().getKind() !== SyntaxKind.ImportKeyword) {
        return undefined;
    }
    const [specifier] = call.getArguments();
    if (!Node.isStringLiteral(specifier)) {
        return undefined;
    }
    const declaration = specifier.getSymbol()?.getDeclarations()[0];
    return Node.isSourceFile(declaration) ? declaration : undefined;
}
