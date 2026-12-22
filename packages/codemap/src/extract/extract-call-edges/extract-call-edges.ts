import { Node, SyntaxKind } from "ts-morph";
import type {
    CallExpression,
    ClassDeclaration,
    ClassExpression,
    NewExpression,
    SourceFile,
} from "ts-morph";
import { buildNodeId } from "../build-node-id/build-node-id.js";
import { isMappedDeclaration } from "../is-mapped-declaration/is-mapped-declaration.js";
import type { EdgeFactType } from "../extract-file-facts/extract-file-facts.type.js";
import { toMappedFilePath } from "../to-mapped-file-path/to-mapped-file-path.js";

/** What a call resolves to. */
type CallTargetType =
    | { kind: "node"; id: string }
    | { kind: "off-map" }
    | { kind: "local" }
    | { kind: "unresolved" };

/**
 * Reads a file's `calls` edges: each call whose target the type checker
 * resolves to a declaration on the map, from the declaration that makes the
 * call (the file, for a top-level call) to the one it calls.
 */
export function extractCallEdges(options: {
    root: string;
    sourceFile: SourceFile;
    filePath: string;
    callers: ReadonlyMap<Node, string>;
    sourcePaths?: ReadonlySet<string> | undefined;
}): { edges: EdgeFactType[]; unresolvedCalls: number } {
    const { root, sourceFile, filePath, callers, sourcePaths } = options;
    const edges: EdgeFactType[] = [];
    let unresolvedCalls = 0;

    for (const call of sourceFile.getDescendants().filter(isCallOrNew)) {
        if (
            Node.isCallExpression(call) &&
            call.getExpression().getKind() === SyntaxKind.ImportKeyword
        ) {
            continue;
        }

        const caller = findCaller(call, callers);
        const target = resolveCallTarget({
            root,
            call,
            callerNode: caller?.node,
            sourcePaths,
        });

        if (target.kind === "unresolved") {
            unresolvedCalls += 1;
        } else if (target.kind === "node") {
            const from = caller?.id ?? filePath;
            if (target.id !== from) {
                edges.push({
                    from,
                    to: target.id,
                    rel: "calls",
                    confidence: "static",
                });
            }
        }
    }

    return { edges, unresolvedCalls };
}

function isCallOrNew(node: Node): node is CallExpression | NewExpression {
    return Node.isCallExpression(node) || Node.isNewExpression(node);
}

function findCaller(
    call: CallExpression | NewExpression,
    callers: ReadonlyMap<Node, string>,
): { node: Node; id: string } | undefined {
    for (const ancestor of call.getAncestors()) {
        const id = callers.get(ancestor);
        if (id !== undefined) {
            return { node: ancestor, id };
        }
    }
    return undefined;
}

function resolveCallTarget(options: {
    root: string;
    call: CallExpression | NewExpression;
    callerNode: Node | undefined;
    sourcePaths: ReadonlySet<string> | undefined;
}): CallTargetType {
    const { root, call, callerNode, sourcePaths } = options;
    if (
        Node.isNewExpression(call) ||
        call.getExpression().getKind() === SyntaxKind.SuperKeyword
    ) {
        return resolveConstructorTarget({
            root,
            call,
            callerNode,
            sourcePaths,
        });
    }
    const signature = call
        .getProject()
        .getTypeChecker()
        .getResolvedSignature(call);
    // An `any` callee resolves to a signature with no declaration.
    if (signature?.compilerSignature.declaration === undefined) {
        return { kind: "unresolved" };
    }

    const declaration = toDeclarationNode(signature.getDeclaration());
    if (
        toMappedFilePath({
            root,
            sourceFile: declaration.getSourceFile(),
            sourcePaths,
        }) === undefined
    ) {
        return { kind: "off-map" };
    }

    if (isMappedDeclaration(declaration)) {
        const id = buildNodeId({ root, node: declaration });
        if (id !== undefined) {
            return { kind: "node", id };
        }
    }

    if (
        callerNode !== undefined &&
        isLocalHelper(declaration) &&
        declaration.getAncestors().some((ancestor) => ancestor === callerNode)
    ) {
        return { kind: "local" };
    }

    return { kind: "unresolved" };
}

/** Resolves `new X()` or `super()` to the class it constructs. */
function resolveConstructorTarget(options: {
    root: string;
    call: CallExpression | NewExpression;
    callerNode: Node | undefined;
    sourcePaths: ReadonlySet<string> | undefined;
}): CallTargetType {
    const { root, call, callerNode, sourcePaths } = options;
    const constructed = Node.isNewExpression(call)
        ? call.getExpression()
        : findEnclosingClass(call)?.getExtends()?.getExpression();
    const declarations =
        constructed?.getType().getSymbol()?.getDeclarations() ?? [];
    const first = declarations[0];
    if (first === undefined) {
        return { kind: "unresolved" };
    }

    if (
        toMappedFilePath({
            root,
            sourceFile: first.getSourceFile(),
            sourcePaths,
        }) === undefined
    ) {
        return { kind: "off-map" };
    }

    const declaration = declarations.find((candidate) =>
        Node.isClassDeclaration(candidate),
    );
    if (declaration === undefined) {
        return { kind: "unresolved" };
    }

    if (isMappedDeclaration(declaration)) {
        const id = buildNodeId({
            root,
            node: findConstructor(declaration) ?? declaration,
        });
        if (id !== undefined) {
            return { kind: "node", id };
        }
    } else if (
        callerNode !== undefined &&
        declaration.getAncestors().some((ancestor) => ancestor === callerNode)
    ) {
        return { kind: "local" };
    }

    return { kind: "unresolved" };
}

/** The class whose constructor holds a `super()` call, a class expression included. */
function findEnclosingClass(
    call: CallExpression,
): ClassDeclaration | ClassExpression | undefined {
    return call.getFirstAncestor(
        (ancestor): ancestor is ClassDeclaration | ClassExpression =>
            Node.isClassDeclaration(ancestor) ||
            Node.isClassExpression(ancestor),
    );
}

function findConstructor(declaration: ClassDeclaration): Node | undefined {
    return declaration.getConstructors()[0];
}

/**
 * A function or arrow assigned to a `const` or exported as default is mapped as
 * that `const` or export.
 */
function toDeclarationNode(declaration: Node): Node {
    if (
        Node.isArrowFunction(declaration) ||
        Node.isFunctionExpression(declaration)
    ) {
        const parent = declaration.getParent();
        if (
            Node.isVariableDeclaration(parent) ||
            Node.isExportAssignment(parent)
        ) {
            return parent;
        }
    }
    return declaration;
}

/** Whether a declaration is a helper with a body, which a caller may declare inside itself. */
function isLocalHelper(declaration: Node): boolean {
    return (
        Node.isFunctionDeclaration(declaration) ||
        Node.isVariableDeclaration(declaration) ||
        Node.isArrowFunction(declaration) ||
        Node.isFunctionExpression(declaration) ||
        Node.isMethodDeclaration(declaration)
    );
}
