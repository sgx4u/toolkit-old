import { Node, SyntaxKind } from "ts-morph";
import type {
    CallExpression,
    ExportDeclaration,
    ImportDeclaration,
    SourceFile,
} from "ts-morph";
import type { EdgeFactType } from "../extract-file-facts/extract-file-facts.type.js";
import { toMappedFilePath } from "../to-mapped-file-path/to-mapped-file-path.js";

/**
 * Reads a file's `imports` and `reexports` edges to other files on the map,
 * `import("…")` of a written path included.
 */
export function extractImportEdges(options: {
    root: string;
    sourceFile: SourceFile;
    filePath: string;
    sourcePaths?: ReadonlySet<string> | undefined;
}): EdgeFactType[] {
    const { root, sourceFile, filePath, sourcePaths } = options;
    const edges: EdgeFactType[] = [];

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
            isTypeOnlyImport(declaration) ? "typeOnly" : undefined,
        );
    }
    for (const declaration of sourceFile.getExportDeclarations()) {
        if (declaration.hasModuleSpecifier()) {
            addEdge(
                declaration.getModuleSpecifierSourceFile(),
                "reexports",
                isTypeOnlyExport(declaration) ? "typeOnly" : undefined,
            );
        }
    }
    for (const call of sourceFile.getDescendantsOfKind(
        SyntaxKind.CallExpression,
    )) {
        addEdge(findDynamicImportTarget(call), "imports", "dynamic");
    }

    return edges;
}

function isTypeOnlyImport(declaration: ImportDeclaration): boolean {
    if (declaration.isTypeOnly()) {
        return true;
    }
    const namedImports = declaration.getNamedImports();
    return (
        declaration.getDefaultImport() === undefined &&
        declaration.getNamespaceImport() === undefined &&
        namedImports.length > 0 &&
        namedImports.every((namedImport) => namedImport.isTypeOnly())
    );
}

function isTypeOnlyExport(declaration: ExportDeclaration): boolean {
    if (declaration.isTypeOnly()) {
        return true;
    }
    const namedExports = declaration.getNamedExports();
    return (
        declaration.getNamespaceExport() === undefined &&
        namedExports.length > 0 &&
        namedExports.every((namedExport) => namedExport.isTypeOnly())
    );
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
