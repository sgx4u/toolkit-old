import { Node } from "ts-morph";
import type { Symbol as MorphSymbol } from "ts-morph";
import type { PropFactType } from "../../extract-file-facts/extract-file-facts.type.js";
import { formatTypeText } from "../../format-type-text/format-type-text.js";
import { readSourceText } from "../../read-source-text/read-source-text.js";
import { readTypeText } from "../../read-type-text/read-type-text.js";
import { compareCodeUnits } from "../../../utils/compare-code-units.util.js";
import type { FunctionLikeType } from "../react.type.js";

/** Splits type text into the identifiers it names. */
const NOT_IDENTIFIER = /[^\w$]+/u;

/**
 * The props of a React component: one fact per property of its first
 * parameter's type that the repository itself declares, those of the component's own file first, each file's in the order they are declared,
 * with the type text as seen from the component and `optional` when the
 * property is.
 */
export function readProps(fn: FunctionLikeType): PropFactType[] | undefined {
    const [parameter] = fn.getParameters();
    if (parameter === undefined) {
        return undefined;
    }

    const constraints = fn.getTypeParameters().flatMap((typeParameter) => {
        const constraint = typeParameter.getConstraint();
        return constraint === undefined
            ? []
            : [
                  {
                      name: typeParameter.getName(),
                      text: formatTypeText(readSourceText(constraint)),
                  },
              ];
    });

    return parameter
        .getType()
        .getProperties()
        .filter((symbol) => isOwnProp(symbol))
        .sort(compareProps(fn.getSourceFile().getFilePath()))
        .map((symbol) => {
            const [declaration] = listOwnDeclarations(symbol);
            const { text, unresolved } = readTypeText({
                type: symbol.getTypeAtLocation(parameter),
                enclosingNode: fn,
                typeNode:
                    Node.isPropertySignature(declaration) ||
                    Node.isPropertyDeclaration(declaration)
                        ? declaration.getTypeNode()
                        : undefined,
            });

            const prop: PropFactType = { name: symbol.getName(), type: text };
            if (symbol.isOptional()) {
                prop.optional = true;
            }

            const names = new Set(text.split(NOT_IDENTIFIER));
            const constraint = constraints.find((candidate) =>
                names.has(candidate.name),
            );
            if (constraint !== undefined) {
                prop.constraint = constraint.text;
            }
            if (unresolved) {
                prop.unresolved = true;
            }

            return prop;
        });
}

/**
 * Orders props by where the repository declares each, those of the component's
 * own file first, then by name. The type checker lists the props of a union or
 * mapped type, such as `Omit<…>`, in an order that an unrelated file can change.
 */
function compareProps(
    componentFile: string,
): (left: MorphSymbol, right: MorphSymbol) => number {
    // 0 for the component's file, 1 for another, 2 for a prop declared nowhere.
    const rank = (declaration: Node | undefined): number =>
        declaration === undefined
            ? 2
            : Number(
                  declaration.getSourceFile().getFilePath() !== componentFile,
              );
    return (left, right) => {
        const [first] = listOwnDeclarations(left);
        const [second] = listOwnDeclarations(right);
        const byPlace =
            rank(first) - rank(second) ||
            (first === undefined || second === undefined
                ? 0
                : comparePlaces(first, second));
        return byPlace || compareCodeUnits(left.getName(), right.getName());
    };
}

function comparePlaces(left: Node, right: Node): number {
    return (
        compareCodeUnits(
            left.getSourceFile().getFilePath(),
            right.getSourceFile().getFilePath(),
        ) || left.getStart() - right.getStart()
    );
}

/**
 * Whether the property is declared outside `node_modules` and TypeScript's
 * lib, or has no declaration (a synthesized property).
 */
function isOwnProp(symbol: MorphSymbol): boolean {
    return (
        symbol.getDeclarations().length === 0 ||
        listOwnDeclarations(symbol).length > 0
    );
}

/** The repository's own declarations of a property, in the order of their places. */
function listOwnDeclarations(symbol: MorphSymbol): Node[] {
    return symbol
        .getDeclarations()
        .filter((declaration) => {
            const sourceFile = declaration.getSourceFile();
            return !(
                sourceFile.isInNodeModules() ||
                sourceFile.isFromExternalLibrary() ||
                declaration
                    .getProject()
                    .getProgram()
                    .compilerObject.isSourceFileDefaultLibrary(
                        sourceFile.compilerNode,
                    )
            );
        })
        .sort(comparePlaces);
}
