import { rewriteAnchorReferences } from "../utils/anchor-reference.util.js";
import { resolvePointer } from "../utils/json-pointer.util.js";
import { readSchemaText } from "../utils/schema-text.util.js";
import type { RestoreToolArgumentsArgumentsType } from "./restore-tool-arguments.type.js";

type NodeType = Record<string, unknown>;

type ApplicableType = {
    /** Schemas the value has to match. */
    all: NodeType[];
    /** Union branches the value may match, one list for each `anyOf`. */
    unions: NodeType[][][];
    /** Every branch of those unions, also the ones the value does not match. */
    branches: unknown[];
    /** Whether a union may sit beside `properties`, as one object for all. */
    isFolded: boolean;
};

/** What is needed to find the schema of one property or item. */
type ChildContextType = {
    /** The child schema one schema names itself. */
    pick: (node: NodeType) => unknown;
    value: unknown;
    root: unknown;
    matches: Map<NodeType, boolean>;
    known: Map<NodeType, unknown>;
    isFolded: boolean;
};

const depthLimit = 500;

/**
 * Removes the nulls that a strict OpenAI tool schema made the model send, so
 * the arguments match the original schema.
 *
 * OpenAI strict mode lists every property as required, so the converted
 * schema lets an optional one be `null`. Such a `null` is removed when the
 * original schema does not require the property and does not accept `null`
 * for it: one `allOf` branch or `$ref` target that refuses it is enough.
 * A `null` the schema allows stays, and so does one in a required
 * property or in a property the schema does not list. Strict mode sends every
 * property of the union branch it picked, so a branch that lists other
 * properties than the object holds is left aside, unless the union sits beside
 * `properties`. So is a branch that gives a property another `type` or fixed
 * value than the object holds. In a union whose branches cannot be told apart, a `null` that
 * one of them allows stays. Objects and arrays are followed through `properties`, `patternProperties`, `items`, `prefixItems`,
 * `allOf`, `anyOf`, `oneOf` and local `$ref`, those to an `$anchor` included,
 * to 500 levels.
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
    rewriteAnchorReferences(root);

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
    const applicable: ApplicableType = {
        all: [],
        unions: [],
        branches: [],
        isFolded: false,
    };
    collectSchemas(schemas, value, root, applicable);
    const nodes = [...applicable.all, ...applicable.unions.flat(2)];
    const matches = new Map<NodeType, boolean>();
    const { isFolded } = applicable;
    const childrenOf = (pick: (node: NodeType) => unknown): unknown[] => {
        const known = new Map<NodeType, unknown>();
        const context = { pick, value, root, matches, known, isFolded };
        return schemas
            .map((schema) => readChildSchema(schema, context))
            .filter((child) => child !== undefined);
    };
    if (Array.isArray(value)) {
        return value.map((item, index) =>
            restoreValue(
                item,
                childrenOf((node) => readItemSchema(node, index)),
                root,
                depth + 1,
            ),
        );
    }

    const entries: [string, unknown][] = [];
    for (const [name, item] of Object.entries(value)) {
        const declared = childrenOf((node) => {
            const { properties } = node;
            return isNode(properties) && Object.hasOwn(properties, name)
                ? properties[name]
                : undefined;
        });
        const matched = nodes.flatMap((node) =>
            listPatternSchemas(node["patternProperties"], name),
        );
        const isAdded =
            item === null &&
            (declared.length > 0
                ? !isRequired(name, applicable) &&
                  !declared.every((one) => acceptsNull(one, root, new Map()))
                : isFolded &&
                  matched.length === 0 &&
                  isListed(name, applicable.branches, root));
        if (isAdded) continue;

        const under = [...declared, ...matched];
        entries.push([name, restoreValue(item, under, root, depth + 1)]);
    }

    return Object.fromEntries(entries);
}

/**
 * The schema one property or item of a value has to match under a schema, or
 * `undefined` when the schema says nothing about it. What `allOf`, `$ref` and
 * the schema itself say all holds; of a union, one branch that speaks of it.
 */
function readChildSchema(schema: unknown, context: ChildContextType): unknown {
    const { pick, value, root, matches, known } = context;
    if (!isNode(schema)) return undefined;
    if (known.has(schema)) return known.get(schema);

    // A schema that leads back to itself adds no rule.
    known.set(schema, undefined);
    const read = (one: unknown): unknown => readChildSchema(one, context);
    const isSaid = (one: unknown): boolean => one !== undefined;
    const all = [pick(schema), ...listCombined(schema, root).map(read)].filter(
        isSaid,
    );
    for (const union of [schema["anyOf"], schema["oneOf"]]) {
        if (!Array.isArray(union)) continue;

        const options = chooseBranches(
            union,
            value as object,
            root,
            matches,
            context.isFolded || isNode(schema["properties"]),
        )
            .map(read)
            .filter(isSaid);
        if (options.length === 1) all.push(options[0]);
        else if (options.length > 1) all.push({ anyOf: options });
    }
    const child = all.length > 1 ? { allOf: all } : all[0];
    known.set(schema, child);

    return child;
}

/** Whether any of the schemas, or one they lead to, lists a property. */
function isListed(name: string, schemas: unknown[], root: unknown): boolean {
    const seen = new Set<NodeType>();
    const pending = [...schemas];
    for (const schema of pending) {
        if (!isNode(schema) || seen.has(schema)) continue;

        seen.add(schema);
        const { properties, anyOf, oneOf } = schema;
        if (isNode(properties) && Object.hasOwn(properties, name)) return true;
        pending.push(...listCombined(schema, root));
        for (const one of [anyOf, oneOf].flat()) pending.push(one);
    }

    return false;
}

/** The schemas of the `patternProperties` whose pattern a name matches. */
function listPatternSchemas(patterns: unknown, name: string): unknown[] {
    if (!isNode(patterns)) return [];

    return Object.entries(patterns)
        .filter(([pattern]) => isNameMatched(pattern, name))
        .map(([, schema]) => schema);
}

/** Whether a JSON Schema pattern matches a name; a broken one does not. */
function isNameMatched(pattern: string, name: string): boolean {
    for (const flags of ["u", ""]) {
        try {
            return new RegExp(pattern, flags).test(name);
        } catch {
            // Without the `u` flag more patterns can be read.
        }
    }

    return false;
}

/** Gathers the schemas and those they refer to or combine, for one value. */
function collectSchemas(
    schemas: unknown[],
    value: object,
    root: unknown,
    applicable: ApplicableType,
): void {
    // Each schema is looked at once: unions that refer to each other would
    // otherwise take exponential time.
    const matches = new Map<NodeType, boolean>();
    const seen = new Set<NodeType>();
    const lists = new Set<string>();
    const pending = [...schemas];
    for (const schema of pending) {
        if (!isNode(schema) || seen.has(schema)) continue;

        seen.add(schema);
        applicable.all.push(schema);
        pending.push(...listCombined(schema, root));
    }
    // OpenAI gets a union beside `properties` as one list of them all.
    applicable.isFolded = applicable.all.some((node) =>
        isNode(node["properties"]),
    );
    for (const schema of applicable.all) {
        for (const union of [schema["anyOf"], schema["oneOf"]]) {
            if (!Array.isArray(union) || isRepeated(union, lists)) continue;

            for (const branch of union) applicable.branches.push(branch);
            const { isFolded } = applicable;
            const branches = chooseBranches(
                union,
                value,
                root,
                matches,
                isFolded,
            );
            applicable.unions.push(
                branches.map((branch) =>
                    collectBranch(branch, value, root, matches),
                ),
            );
        }
    }
}

/** Whether a union lists the same references as one already gathered. */
function isRepeated(union: unknown[], lists: Set<string>): boolean {
    const references = union.map((branch) =>
        isNode(branch) && Object.keys(branch).length === 1
            ? branch["$ref"]
            : undefined,
    );
    if (references.some((one) => typeof one !== "string")) return false;
    const list = JSON.stringify(references);
    const isKnown = lists.has(list);
    lists.add(list);

    return isKnown;
}

/** The schemas a schema refers to with `$ref` or joins with `allOf`. */
function listCombined(node: NodeType, root: unknown): unknown[] {
    const { $ref: reference, allOf } = node;
    const target =
        typeof reference === "string" ? [resolvePointer(reference, root)] : [];

    return Array.isArray(allOf) ? target.concat(allOf) : target;
}

/**
 * The branches of a union that leave room for the value, or else all. Of
 * those, the ones whose properties are not the value's keys are left aside,
 * unless none would stay or the union was folded into one object.
 */
function chooseBranches(
    union: unknown[],
    value: object,
    root: unknown,
    matches: Map<NodeType, boolean>,
    isFolded: boolean,
): unknown[] {
    const matching = union.filter((branch) =>
        isMatching(branch, value, root, matches),
    );
    const candidates = matching.length > 0 ? matching : union;
    if (isFolded || Array.isArray(value)) return candidates;
    const keys = Object.keys(value);
    const fitting = candidates.filter((branch) =>
        mayHoldKeys(branch, keys, root),
    );

    return fitting.length > 0 ? fitting : candidates;
}

/**
 * Whether an object with these keys can come from a strict branch: its
 * properties, with those of `$ref` and `allOf`, are exactly the keys. A branch
 * with a union, `patternProperties` or no `properties` may hold any keys.
 */
function mayHoldKeys(branch: unknown, keys: string[], root: unknown): boolean {
    const listed = new Set<string>();
    const seen = new Set<NodeType>();
    const pending = [branch];
    let isListing = false;
    for (const schema of pending) {
        if (!isNode(schema) || seen.has(schema)) continue;

        seen.add(schema);
        const { properties, patternProperties, anyOf, oneOf } = schema;
        if (anyOf || oneOf || patternProperties) return true;
        if (isNode(properties)) {
            isListing = true;
            for (const name of Object.keys(properties)) listed.add(name);
        }
        pending.push(...listCombined(schema, root));
    }

    return (
        !isListing ||
        (keys.length === listed.size && keys.every((key) => listed.has(key)))
    );
}

/** Whether a schema, with all it refers to and combines, may hold the value. */
function isMatching(
    schema: unknown,
    value: object,
    root: unknown,
    matches: Map<NodeType, boolean>,
): boolean {
    if (!isNode(schema)) return true;
    const known = matches.get(schema);
    if (known !== undefined) return known;

    // A schema that leads back to itself adds no rule.
    matches.set(schema, true);
    const holds = (one: unknown): boolean =>
        isMatching(one, value, root, matches);
    const result =
        mayMatch(schema, value, root) &&
        listCombined(schema, root).every(holds) &&
        [schema["anyOf"], schema["oneOf"]].every(
            (union) => !Array.isArray(union) || union.some(holds),
        );
    matches.set(schema, result);

    return result;
}

/** Every schema one union branch leads to. */
function collectBranch(
    branch: unknown,
    value: object,
    root: unknown,
    matches: Map<NodeType, boolean>,
): NodeType[] {
    const nodes = new Set<NodeType>();
    const lists = new Set<string>();
    const pending = [branch];
    for (const schema of pending) {
        if (!isNode(schema) || nodes.has(schema)) continue;

        nodes.add(schema);
        pending.push(...listCombined(schema, root));
        for (const union of [schema["anyOf"], schema["oneOf"]]) {
            if (!Array.isArray(union) || isRepeated(union, lists)) continue;
            const isFolded = isNode(schema["properties"]);
            pending.push(
                ...chooseBranches(union, value, root, matches, isFolded),
            );
        }
    }

    return [...nodes];
}

/**
 * Whether the types and the fixed values of a schema leave room for a value. A
 * required property that does not accept `null` leaves none for a `null`.
 */
function mayMatch(node: NodeType, value: object, root: unknown): boolean {
    const { type, properties, required } = node;
    if (!isOfType(value, type)) return false;
    if (!isNode(properties)) return true;

    return Object.entries(value).every(([name, item]) => {
        const property = Object.hasOwn(properties, name) && properties[name];
        if (!isNode(property)) return true;
        if (item === null) {
            const isAsked = Array.isArray(required) && required.includes(name);
            return !isAsked || acceptsNull(property, root, new Map());
        }
        if (!isOfType(item, property["type"])) return false;
        const allowed =
            "const" in property ? [property["const"]] : property["enum"];
        return !Array.isArray(allowed) || allowed.includes(item);
    });
}

/** Whether a JSON value is of a `type` keyword; any value is when not set. */
function isOfType(value: unknown, type: unknown): boolean {
    if (type === undefined) return true;
    const types = [type].flat();
    const kind = Array.isArray(value) ? "array" : typeof value;

    return (
        types.includes(kind) ||
        (Number.isInteger(value) && types.includes("integer"))
    );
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
    known: Map<unknown, boolean>,
): boolean {
    if (schema === false) return false;
    if (!isNode(schema)) return true;
    const answer = known.get(schema);
    if (answer !== undefined) return answer;

    // A schema that leads back to itself adds no rule.
    known.set(schema, true);
    const result = readsNull(schema, root, known);
    known.set(schema, result);

    return result;
}

/** Whether the keywords of one schema leave room for `null`. */
function readsNull(
    schema: NodeType,
    root: unknown,
    known: Map<unknown, boolean>,
): boolean {
    const accepts = (one: unknown): boolean => acceptsNull(one, root, known);
    const { type, nullable, enum: values, anyOf, oneOf, allOf } = schema;
    if (nullable === true) return true;
    if (type !== undefined && ![type].flat().includes("null")) return false;
    if (Array.isArray(values) && !values.includes(null)) return false;
    if ("const" in schema && schema["const"] !== null) return false;
    if (Array.isArray(anyOf) && !anyOf.some(accepts)) return false;
    // `oneOf` rejects a value that two of its branches take.
    if (Array.isArray(oneOf) && oneOf.filter(accepts).length !== 1) {
        return false;
    }
    if (Array.isArray(allOf) && !allOf.every(accepts)) return false;
    const { $ref: reference } = schema;

    return (
        typeof reference !== "string" ||
        accepts(resolvePointer(reference, root))
    );
}

/** Whether `value` is an object that can hold keywords. */
function isNode(value: unknown): value is NodeType {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
