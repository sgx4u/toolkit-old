import { readSchemaText } from "../utils/schema-text.util.js";
import type { RestoreToolArgumentsArgumentsType } from "./restore-tool-arguments.type.js";

type NodeType = Record<string, unknown>;

type ApplicableType = {
    /** Schemas the value has to match. */
    all: NodeType[];
    /** Union branches the value may match, one list for each `anyOf`. */
    unions: NodeType[][][];
};

const depthLimit = 500;

/**
 * Removes the nulls that a strict OpenAI tool schema made the model send, so
 * the arguments match the original schema.
 *
 * OpenAI strict mode lists every property as required, so the converted
 * schema lets an optional one be `null`. Such a `null` is removed when the
 * original schema does not require the property and does not accept `null`
 * for it. A `null` the schema allows stays, and so does one in a required
 * property or in a property the schema does not list. Objects and arrays are
 * followed through `properties`, `items`, `prefixItems`, `allOf`, `anyOf`,
 * `oneOf` and local `$ref`, to 500 levels.
 *
 * The result is a copy. The arguments come back as they are when the schema
 * cannot be read. Nothing throws and no input is mutated.
 *
 * @example
 * restoreToolArguments({
 *     schema: {
 *         type: "object",
 *         properties: { city: { type: "string" }, unit: { type: "string" } },
 *         required: ["city"],
 *     },
 *     arguments: { city: "Pune", unit: null },
 * }) // { city: "Pune" }
 * @see {@link toToolSchema} Makes the optional properties nullable.
 * @see {@link readLlmResponse} Reads the tool calls of a reply.
 */
export function restoreToolArguments({
    schema,
    arguments: value,
}: RestoreToolArgumentsArgumentsType): unknown {
    const text = readSchemaText(schema, "input");
    if (text === undefined) return value;
    const root = JSON.parse(text) as unknown;

    return restoreValue(value, [root], root, 0);
}

/** Copies a value, without the added nulls, under the schemas that describe it. */
function restoreValue(
    value: unknown,
    schemas: unknown[],
    root: unknown,
    depth: number,
): unknown {
    if (typeof value !== "object" || value === null || depth >= depthLimit) {
        return value;
    }
    const applicable: ApplicableType = { all: [], unions: [] };
    // Each schema once, or a recursive union doubles the list at every level.
    for (const schema of new Set(schemas)) {
        collectSchemas(schema, value, root, applicable, new Set());
    }
    const nodes = [...applicable.all, ...applicable.unions.flat(2)];
    if (Array.isArray(value)) {
        return value.map((item, index) =>
            restoreValue(
                item,
                nodes.map((node) => readItemSchema(node, index)),
                root,
                depth + 1,
            ),
        );
    }

    const entries: [string, unknown][] = [];
    for (const [name, item] of Object.entries(value)) {
        const declared = nodes.flatMap((node) => {
            const { properties } = node;
            return isNode(properties) && Object.hasOwn(properties, name)
                ? [properties[name]]
                : [];
        });
        const isAdded =
            item === null &&
            declared.length > 0 &&
            !isRequired(name, applicable) &&
            !declared.some((one) => acceptsNull(one, root, new Set()));
        if (isAdded) continue;

        entries.push([name, restoreValue(item, declared, root, depth + 1)]);
    }

    return Object.fromEntries(entries);
}

/** Gathers a schema and those it refers to or combines, for one value. */
function collectSchemas(
    schema: unknown,
    value: object,
    root: unknown,
    applicable: ApplicableType,
    seen: Set<unknown>,
): void {
    if (!isNode(schema) || seen.has(schema)) return;
    seen.add(schema);
    applicable.all.push(schema);
    const { $ref: reference, allOf, anyOf, oneOf } = schema;
    if (typeof reference === "string") {
        const target = resolvePointer(reference, root);
        collectSchemas(target, value, root, applicable, seen);
    }
    for (const branch of Array.isArray(allOf) ? allOf : []) {
        collectSchemas(branch, value, root, applicable, seen);
    }
    for (const union of [anyOf, oneOf]) {
        if (!Array.isArray(union)) continue;

        const branches = union.map((branch) => {
            const inner: ApplicableType = { all: [], unions: [] };
            collectSchemas(branch, value, root, inner, new Set(seen));
            return [...inner.all, ...inner.unions.flat(2)];
        });
        const matching = branches.filter((nodes) =>
            nodes.every((node) => mayMatch(node, value)),
        );
        applicable.unions.push(matching.length > 0 ? matching : branches);
    }
}

/** Whether the type and the fixed values of a schema leave room for a value. */
function mayMatch(node: NodeType, value: object): boolean {
    const { type, properties } = node;
    const kind = Array.isArray(value) ? "array" : "object";
    if (type !== undefined && ![type].flat().includes(kind)) return false;
    if (!isNode(properties)) return true;

    return Object.entries(value).every(([name, item]) => {
        const property = Object.hasOwn(properties, name) && properties[name];
        if (!isNode(property) || item === null) return true;
        const allowed =
            "const" in property ? [property["const"]] : property["enum"];
        return !Array.isArray(allowed) || allowed.includes(item);
    });
}

/** Whether every way of matching the schemas asks for the property. */
function isRequired(name: string, { all, unions }: ApplicableType): boolean {
    const asks = (node: NodeType): boolean =>
        Array.isArray(node["required"]) && node["required"].includes(name);

    return (
        all.some(asks) ||
        unions.some((branches) => branches.every((nodes) => nodes.some(asks)))
    );
}

/** The schema of one position of an array. */
function readItemSchema(node: NodeType, index: number): unknown {
    const { items, prefixItems, additionalItems } = node;
    if (Array.isArray(items)) return items[index] ?? additionalItems;
    if (Array.isArray(prefixItems)) return prefixItems[index] ?? items;

    return items;
}

/** Whether a schema accepts `null`; a schema that cannot be followed does. */
function acceptsNull(
    schema: unknown,
    root: unknown,
    seen: Set<unknown>,
): boolean {
    if (schema === false) return false;
    if (!isNode(schema) || seen.has(schema)) return true;
    seen.add(schema);
    const accepts = (one: unknown): boolean =>
        acceptsNull(one, root, new Set(seen));
    const { type, nullable, enum: values, anyOf, oneOf, allOf } = schema;
    if (nullable === true) return true;
    if (type !== undefined && ![type].flat().includes("null")) return false;
    if (Array.isArray(values) && !values.includes(null)) return false;
    if ("const" in schema && schema["const"] !== null) return false;
    for (const union of [anyOf, oneOf]) {
        if (Array.isArray(union) && !union.some(accepts)) return false;
    }
    if (Array.isArray(allOf) && !allOf.every(accepts)) return false;
    const { $ref: reference } = schema;

    return (
        typeof reference !== "string" ||
        accepts(resolvePointer(reference, root))
    );
}

/** The value a `#/…` pointer names, or `undefined`. */
function resolvePointer(reference: string, root: unknown): unknown {
    if (reference !== "#" && !reference.startsWith("#/")) return undefined;
    let value = root;
    for (const segment of reference.split("/").slice(1)) {
        const name = segment.replaceAll("~1", "/").replaceAll("~0", "~");
        if (typeof value !== "object" || value === null) return undefined;
        value = (value as NodeType)[name];
    }

    return value;
}

/** Whether `value` is an object that can hold keywords. */
function isNode(value: unknown): value is NodeType {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
