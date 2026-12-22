import { ts } from "ts-morph";
import type { Node } from "ts-morph";

/**
 * Reads the tokens of one or more nodes as text, in source order, without
 * comments, JSDoc, whitespace or line breaks.
 */
export function readTokens(options: {
    nodes: readonly Node[];
    exclude?: readonly (Node | undefined)[];
}): string[] {
    const { nodes, exclude = [] } = options;
    const excluded = new Set<ts.Node>();
    for (const node of exclude) {
        if (node !== undefined) {
            excluded.add(node.compilerNode);
        }
    }

    const tokens: string[] = [];
    for (const node of nodes) {
        collectTokens({
            node: node.compilerNode,
            sourceFile: node.getSourceFile().compilerNode,
            excluded,
            tokens,
        });
    }

    return withoutTrailingCommas(tokens);
}

const CLOSING_BRACKETS = new Set([")", "]", "}", ">"]);

/**
 * Drops each `,` that is followed by a closing bracket, except an array hole
 * such as `[,]` or `[a, ,]`, where the comma counts.
 */
function withoutTrailingCommas(tokens: readonly string[]): string[] {
    return tokens.filter((token, index) => {
        if (token !== ",") {
            return true;
        }
        const next = tokens[index + 1];
        const previous = tokens[index - 1];
        return (
            next === undefined ||
            !CLOSING_BRACKETS.has(next) ||
            previous === "[" ||
            previous === ","
        );
    });
}

function collectTokens(options: {
    node: ts.Node;
    sourceFile: ts.SourceFile;
    excluded: ReadonlySet<ts.Node>;
    tokens: string[];
}): void {
    const { node, sourceFile, excluded, tokens } = options;
    if (excluded.has(node) || isJsDocKind(node.kind)) {
        return;
    }

    const children = node.getChildren(sourceFile);
    if (children.length === 0) {
        const text = normaliseTokenText(node, sourceFile);
        if (text !== "") {
            tokens.push(text);
        }
        return;
    }

    for (const child of children) {
        collectTokens({ node: child, sourceFile, excluded, tokens });
    }
}

function isJsDocKind(kind: ts.SyntaxKind): boolean {
    return (
        kind >= ts.SyntaxKind.FirstJSDocNode &&
        kind <= ts.SyntaxKind.LastJSDocNode
    );
}

function normaliseTokenText(node: ts.Node, sourceFile: ts.SourceFile): string {
    const text = node.getText(sourceFile).replace(/\r\n?/g, "\n");
    if (node.kind === ts.SyntaxKind.JsxText) {
        return text.replace(/\s+/g, " ").trim();
    }
    return text;
}
