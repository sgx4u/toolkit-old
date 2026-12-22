import { Node } from "ts-morph";
import type { Symbol as MorphSymbol } from "ts-morph";
import type { PropFactType } from "../../extract-file-facts/extract-file-facts.type.js";
import { formatTypeText } from "../../format-type-text/format-type-text.js";
import { readSourceText } from "../../read-source-text/read-source-text.js";
import { readTypeText } from "../../read-type-text/read-type-text.js";
import type { FunctionLikeType } from "../react.type.js";

/** Splits type text into the identifiers it names. */
const NOT_IDENTIFIER = /[^\w$]+/u;

/**
 * The props of a React component: one fact per property of its first
 * parameter's type that the repository itself declares, in declaration order,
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
        .map((symbol) => {
            const declaration = symbol.getDeclarations()[0];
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
 * Whether any declaration of the property is outside `node_modules` and
 * TypeScript's lib, or it has none (a synthesized property).
 */
function isOwnProp(symbol: MorphSymbol): boolean {
    const declarations = symbol.getDeclarations();
    return (
        declarations.length === 0 ||
        declarations.some((declaration) => {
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
    );
}
