import { Node } from "ts-morph";
import type { ParameterDeclaration } from "ts-morph";
import type { ParameterFactType } from "../extract-file-facts/extract-file-facts.type.js";
import { formatDecorator } from "../nest/read-nest-decorator/read-nest-decorator.js";
import { readTypeText } from "../read-type-text/read-type-text.js";

/** Reads the parameters of a function, method, constructor or setter as facts. */
export function readParameters(
    parameters: readonly ParameterDeclaration[],
): ParameterFactType[] {
    return parameters.map((parameter) => {
        const { text, unresolved } = readTypeText({
            type: parameter.getType(),
            enclosingNode: parameter,
            typeNode: parameter.getTypeNode(),
        });
        const fact: ParameterFactType = {
            name: readParameterName(parameter),
            type: text,
        };

        if (parameter.isRestParameter()) {
            fact.rest = true;
        } else if (parameter.isOptional()) {
            fact.optional = true;
        }
        if (unresolved) {
            fact.unresolved = true;
        }

        const decorators = parameter.getDecorators();
        if (decorators.length > 0) {
            fact.source = decorators.map(formatDecorator).join(" ");
        }

        return fact;
    });
}

function readParameterName(parameter: ParameterDeclaration): string {
    return readBindingName(parameter.getNameNode());
}

/**
 * A binding's name: the identifier, or a pattern written from its binding names
 * only, so a default value is never read.
 */
function readBindingName(nameNode: Node): string {
    if (Node.isObjectBindingPattern(nameNode)) {
        const names = nameNode.getElements().map((element) => {
            const name = readBindingName(element.getNameNode());
            const property = element.getPropertyNameNode();
            const isNested = !Node.isIdentifier(element.getNameNode());
            return isNested && isPlainKey(property)
                ? `${property.getText()}: ${name}`
                : name;
        });
        return `{ ${names.join(", ")} }`;
    }
    if (Node.isArrayBindingPattern(nameNode)) {
        const names = nameNode
            .getElements()
            .map((element) =>
                Node.isBindingElement(element)
                    ? readBindingName(element.getNameNode())
                    : "",
            );
        return `[${names.join(", ")}]`;
    }
    return nameNode.getText();
}

/** Whether a property key is a plain name or literal, not a computed expression. */
function isPlainKey(key: Node | undefined): key is Node {
    return (
        Node.isIdentifier(key) ||
        Node.isStringLiteral(key) ||
        Node.isNumericLiteral(key)
    );
}
