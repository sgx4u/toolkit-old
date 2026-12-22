import { parseJsonPointer } from "../parse-json-pointer/parse-json-pointer.js";
import type { JsonPatchOperationType } from "../types/json-patch.type.js";
import { isEqualJson } from "../utils/json-data.util.js";
import { missing, readChild } from "../utils/json-pointer.util.js";
import type { ApplyJsonPatchArgumentsType } from "./apply-json-patch.type.js";

/**
 * Applies an RFC 6902 JSON Patch and returns the edited document.
 *
 * All six operations are supported. The patch is atomic: when one operation
 * cannot apply, such as a failed `test`, a missing target or an attempt to
 * remove the whole document, the result is `undefined`. The input is not
 * changed; parts that no operation touches are shared with it. A `__proto__`
 * path cannot be applied.
 *
 * @example
 * applyJsonPatch({ document: { a: 1 }, patch: [{ op: "add", path: "/b", value: 2 }] }); // { a: 1, b: 2 }
 * applyJsonPatch({ document: { a: 1 }, patch: [{ op: "remove", path: "/x" }] }); // undefined
 * @see {@link createJsonPatch}
 */
export function applyJsonPatch({
    document,
    patch,
}: ApplyJsonPatchArgumentsType): unknown {
    let result = document;
    for (const operation of patch) {
        result = applyOperation(result, operation);
        if (result === missing) return undefined;
    }

    return result;
}

/** Applies one operation, or returns `missing`. */
function applyOperation(
    document: unknown,
    operation: JsonPatchOperationType,
): unknown {
    const path = parseJsonPointer(operation.path);
    if (path === undefined) return missing;

    switch (operation.op) {
        case "add":
        case "replace":
            return editDocument(document, path, operation.op, operation.value);
        case "remove":
            return editDocument(document, path, "remove", undefined);
        case "test": {
            const found = readPath(document, path);
            return found !== missing && isEqualJson(found, operation.value)
                ? document
                : missing;
        }
        case "move":
        case "copy": {
            const from = parseJsonPointer(operation.from);
            const value = from ? readPath(document, from) : missing;
            if (value === missing) return missing;
            if (operation.op === "copy") {
                return editDocument(document, path, "add", value);
            }

            if (operation.from === operation.path) return document;
            if (operation.path.startsWith(`${operation.from}/`)) return missing;

            const removed = editDocument(document, from!, "remove", undefined);
            return removed === missing
                ? missing
                : editDocument(removed, path, "add", value);
        }
        default:
            return missing;
    }
}

/** Returns the value at `path`, or `missing`. */
function readPath(document: unknown, path: readonly string[]): unknown {
    let value = document;
    for (const token of path) value = readChild(value, token);

    return value;
}

/** Returns a copy of the document with one place edited, or `missing`. */
function editDocument(
    document: unknown,
    path: readonly string[],
    kind: "add" | "replace" | "remove",
    value: unknown,
): unknown {
    if (path.length === 0) return kind === "remove" ? missing : value;

    const parents = [document];
    for (const token of path.slice(0, -1)) {
        parents.push(readChild(parents.at(-1), token));
    }

    let result = editContainer(parents.pop(), path.at(-1)!, kind, value);
    for (let index = parents.length - 1; index >= 0; index -= 1) {
        if (result === missing) return missing;

        result = editContainer(parents[index], path[index]!, "replace", result);
    }

    return result;
}

/** Returns a copy of an array or object with one child edited, or `missing`. */
function editContainer(
    container: unknown,
    token: string,
    kind: "add" | "replace" | "remove",
    value: unknown,
): unknown {
    if (container === null || typeof container !== "object") return missing;
    if (token === "__proto__") return missing;
    if (kind !== "add" && readChild(container, token) === missing) {
        return missing;
    }

    if (!Array.isArray(container)) {
        const copy: Record<string, unknown> = { ...container };
        if (kind === "remove") delete copy[token];
        else copy[token] = value;

        return copy;
    }

    const index = token === "-" ? container.length : Number(token);
    const isIndex = token === "-" || /^(0|[1-9]\d*)$/.test(token);
    if (!isIndex || index > container.length) return missing;

    const copy = [...(container as unknown[])];
    if (kind === "add") copy.splice(index, 0, value);
    else if (kind === "remove") copy.splice(index, 1);
    else copy[index] = value;

    return copy;
}
