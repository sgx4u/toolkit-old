import { Node } from "ts-morph";
import type { Identifier } from "ts-morph";
import type { FunctionLikeType } from "../react.type.js";

/** The React wrappers whose first argument is the component itself. */
const COMPONENT_WRAPPERS = new Set(["memo", "forwardRef"]);

/**
 * The function inside a constant's initializer: the initializer itself when it
 * is an arrow function or function expression, or the function passed to
 * `memo()` or `forwardRef()` (also as `React.memo()`, and nested as
 * `memo(forwardRef(…))`), written there or named, as in `memo(CardImpl)`.
 */
export function unwrapComponent(
    initializer: Node | undefined,
    seen: Set<Node> = new Set(),
): FunctionLikeType | undefined {
    if (
        Node.isArrowFunction(initializer) ||
        Node.isFunctionExpression(initializer)
    ) {
        return initializer;
    }

    if (!Node.isCallExpression(initializer)) {
        return undefined;
    }

    const callee = initializer.getExpression();
    const name = Node.isIdentifier(callee)
        ? callee.getText()
        : Node.isPropertyAccessExpression(callee)
          ? callee.getName()
          : undefined;
    if (name === undefined || !COMPONENT_WRAPPERS.has(name)) {
        return undefined;
    }
    const [wrapped] = initializer.getArguments();
    return Node.isIdentifier(wrapped)
        ? findNamedFunction(wrapped, seen)
        : unwrapComponent(wrapped, seen);
}

/** The function a name stands for, followed through imports. */
function findNamedFunction(
    name: Identifier,
    seen: Set<Node>,
): FunctionLikeType | undefined {
    const symbol = name.getSymbol();
    for (const declaration of (
        symbol?.getAliasedSymbol() ?? symbol
    )?.getDeclarations() ?? []) {
        if (seen.has(declaration)) {
            continue;
        }
        seen.add(declaration);
        if (Node.isFunctionDeclaration(declaration)) {
            return declaration;
        }
        if (Node.isVariableDeclaration(declaration)) {
            return unwrapComponent(declaration.getInitializer(), seen);
        }
    }
    return undefined;
}
