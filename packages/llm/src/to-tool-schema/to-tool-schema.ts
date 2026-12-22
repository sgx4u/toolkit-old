import { providerRules } from "../data/provider-rules.data.js";
import type { ProviderRulesType } from "../data/provider-rules.data.js";
import type { ToolSchemaWarningType } from "../types/tool-schema-warning.type.js";
import type {
    ToToolSchemaArgumentsType,
    ToToolSchemaResultType,
} from "./to-tool-schema.type.js";

type NodeType = Record<string, unknown>;

type ContextType = {
    rules: ProviderRulesType;
    warnings: ToolSchemaWarningType[];
    isRecursive: (reference: string) => boolean;
    counts: {
        depth: number;
        properties: number;
        enumValues: number;
        optional: number;
        unions: number;
    };
};

const depthLimit = 500;

/** Keywords that limit no value, so they may sit beside any other. */
const annotationKeys = new Set([
    "title",
    "description",
    "default",
    "$defs",
    "definitions",
]);

/** What a removed keyword asked for; `{}` stands for its value. */
const ruleSentences: Readonly<Record<string, string>> = {
    minLength: "Minimum length: {}.",
    maxLength: "Maximum length: {}.",
    minimum: "Must be at least {}.",
    maximum: "Must be at most {}.",
    exclusiveMinimum: "Must be greater than {}.",
    exclusiveMaximum: "Must be less than {}.",
    multipleOf: "Must be a multiple of {}.",
    minItems: "Minimum number of items: {}.",
    maxItems: "Maximum number of items: {}.",
    minProperties: "Minimum number of properties: {}.",
    maxProperties: "Maximum number of properties: {}.",
    minContains: "Minimum number of matching items: {}.",
    maxContains: "Maximum number of matching items: {}.",
    pattern: "Must match the pattern {}.",
    format: "Must use the format {}.",
    default: "The default value is {}.",
    uniqueItems: "Items must be unique.",
    contains: "Must contain a matching item.",
    patternProperties: "Property names must match the declared patterns.",
    allOf: "Must match every combined schema.",
    not: "Must not match the rejected schema.",
    if: "Must follow the conditional schema.",
    dependentRequired: "Must satisfy the dependent schema.",
    dependentSchemas: "Must satisfy the dependent schema.",
};

/**
 * Converts a JSON Schema into one the provider accepts, and lists what changed.
 *
 * A keyword the provider does not read is removed, and the rule it stated is
 * added to `description` so the model still sees it. `allOf` branches that
 * agree are joined, and a tuple a provider cannot write becomes one schema
 * for all its items. OpenAI and Anthropic objects forbid extra properties;
 * OpenAI also lists every property as required and lets the optional ones be
 * null. MCP gets an unchanged copy. A root that is not an object, and a
 * provider limit passed, only add a warning. `schema` is `undefined`, with
 * one warning, when the argument holds itself or is a library schema that
 * writes no JSON Schema. A schema nested more than 500 deep becomes `{}`.
 * Nothing throws and no input is mutated.
 *
 * @example
 * toToolSchema({
 *     schema: { type: "object", properties: { city: { type: "string" } } },
 *     provider: "openai",
 * }).schema
 * // { type: "object", properties: { city: { type: ["string", "null"] } }, additionalProperties: false, required: ["city"] }
 * toToolSchema({ schema: { type: "string", minLength: 2 }, provider: "gemini" }).schema
 * // { type: "string", description: "Minimum length: 2." }
 * @see {@link toTool} Builds the whole tool definition.
 */
export function toToolSchema({
    schema,
    provider,
    io = "input",
}: ToToolSchemaArgumentsType): ToToolSchemaResultType {
    const text = readSchemaText(schema, io);
    if (text === undefined) {
        const message = "The schema could not be written as JSON Schema.";
        return {
            schema: undefined,
            warnings: [
                { path: "", keyword: "schema", action: "warned", message },
            ],
        };
    }

    const root = JSON.parse(text) as NodeType;
    const source = JSON.parse(text) as NodeType;
    const rules = providerRules[provider];
    const context: ContextType = {
        rules,
        warnings: [],
        isRecursive: (reference) => isRecursiveReference(reference, source),
        counts: {
            depth: 0,
            properties: 0,
            enumValues: 0,
            optional: 0,
            unions: 0,
        },
    };
    if (rules.keywords !== undefined) {
        convertNode(root, "", 1, context);
        checkLimits(context);
    }
    checkRoot(root, provider === "mcp" && io === "output", context);

    return { schema: root, warnings: context.warnings };
}

/** Writes the JSON text of a plain or Standard JSON Schema. */
function readSchemaText(
    schema: object,
    io: "input" | "output",
): string | undefined {
    if (!("~standard" in schema)) return writeJson(schema);

    const standard = schema["~standard"] as {
        jsonSchema: Record<
            "input" | "output",
            (options: { target: string }) => object
        >;
    };
    for (const target of ["draft-2020-12", "draft-07"]) {
        try {
            return writeJson(standard.jsonSchema[io]({ target }));
        } catch {
            // The next draft may be one the library can write.
        }
    }

    return undefined;
}

/** `JSON.stringify` that returns `undefined` for a cycle or a `BigInt`. */
function writeJson(value: object): string | undefined {
    try {
        return JSON.stringify(value);
    } catch {
        return undefined;
    }
}

/** Rewrites one schema object, and those inside it, for the provider. */
function convertNode(
    node: NodeType,
    path: string,
    depth: number,
    context: ContextType,
): void {
    if (depth > depthLimit) {
        for (const key of Object.keys(node)) delete node[key];
        warn(context, path, "nesting", "dropped", "Nested too deeply.");
        return;
    }
    context.counts.depth = Math.max(context.counts.depth, depth);
    delete node["$schema"];
    const nullable = node["nullable"] === true;
    delete node["nullable"];
    mergeAllOf(node, path, context);
    rewriteKeywords(node, path, context);
    const sentences = removeKeywords(node, path, context);
    convertChildren(node, path, depth, context);
    moveDefinitions(node, path, context);
    closeObject(node, path, context);

    if (sentences.length > 0) {
        const existing = node["description"];
        const text = sentences.join(" ");
        node["description"] =
            typeof existing === "string" ? `${existing} ${text}` : text;
    }
    wrapReference(node, path, context);
    if (nullable) {
        allowNull(node);
        const message = "Rewrote nullable to a null union.";
        warn(context, path, "nullable", "rewritten", message);
    }
    countNode(node, path, context);
}

/** Joins the branches of `allOf` into the schema when none contradicts it. */
function mergeAllOf(node: NodeType, path: string, context: ContextType): void {
    const branches = node["allOf"];
    if (!Array.isArray(branches) || !branches.every(isNode)) return;

    const merged: NodeType = { ...node };
    delete merged["allOf"];
    const isAlone =
        branches.length === 1 &&
        Object.keys(merged).every((key) => annotationKeys.has(key));
    for (const branch of branches) {
        if (!isAlone && "$ref" in branch) return;
        for (const [key, value] of Object.entries(branch)) {
            const current = merged[key];
            if (current === undefined) merged[key] = value;
            else if (key === "required") {
                merged[key] = [
                    ...new Set([current, value].flat() as unknown[]),
                ];
            } else if (
                key === "properties" &&
                isNode(current) &&
                isNode(value) &&
                Object.keys(value).every(
                    (name) => !Object.hasOwn(current, name),
                )
            ) {
                merged[key] = { ...current, ...value };
            } else if (JSON.stringify(current) !== JSON.stringify(value)) {
                return;
            }
        }
    }

    delete node["allOf"];
    Object.assign(node, merged);
    warn(context, path, "allOf", "rewritten", "Merged allOf into the schema.");
}

/** Writes `oneOf`, `const` and tuples the way the provider reads them. */
function rewriteKeywords(
    node: NodeType,
    path: string,
    context: ContextType,
): void {
    const { rules } = context;
    if (Array.isArray(node["oneOf"]) && node["anyOf"] === undefined) {
        node["anyOf"] = node["oneOf"];
        delete node["oneOf"];
        warn(context, path, "oneOf", "rewritten", "Rewrote oneOf to anyOf.");
    }
    if (rules.constAsEnum && "const" in node && !("enum" in node)) {
        node["enum"] = [node["const"]];
        delete node["const"];
        warn(context, path, "const", "rewritten", "Rewrote const to enum.");
    }
    rewriteTuple(node, path, context);
}

/** Writes a tuple as `prefixItems`, or as one schema for all its items. */
function rewriteTuple(
    node: NodeType,
    path: string,
    context: ContextType,
): void {
    const keyword = Array.isArray(node["items"]) ? "items" : "prefixItems";
    const positions = node[keyword];
    if (!Array.isArray(positions)) return;

    const keepsTuples = context.rules.keywords!.includes("prefixItems");
    if (keyword === "prefixItems" && keepsTuples) return;

    const restKey = keyword === "items" ? "additionalItems" : "items";
    const rest = node[restKey];
    delete node[keyword];
    delete node[restKey];
    if (keepsTuples) {
        node["prefixItems"] = positions;
        if (rest !== undefined) node["items"] = rest;
        const message = "Rewrote the list in items to prefixItems.";
        warn(context, path, "items", "rewritten", message);
        return;
    }

    const schemas = isNode(rest) ? [...positions, rest] : positions;
    const distinct = [
        ...new Set(schemas.map((one) => JSON.stringify(one))),
    ].map((text) => JSON.parse(text) as unknown);
    node["items"] = distinct.length === 1 ? distinct[0] : { anyOf: distinct };
    if (distinct.length > 1) {
        const order = `The first ${positions.length} items follow the listed schemas in order.`;
        node["description"] =
            typeof node["description"] === "string"
                ? `${node["description"]} ${order}`
                : order;
    }
    const message = "Rewrote the tuple to one schema for all its items.";
    warn(context, path, keyword, "rewritten", message);
}

/** Removes what the provider cannot read and returns the rules to describe. */
function removeKeywords(
    node: NodeType,
    path: string,
    context: ContextType,
): string[] {
    const sentences: string[] = [];
    for (const [key, value] of Object.entries(node)) {
        const reason = whyRemoved(node, key, context);
        if (reason === undefined) {
            if (key === "$ref") warnIfRecursive(value, path, context);
            continue;
        }

        delete node[key];
        const sentence = describeRule(key, value);
        if (sentence !== undefined) sentences.push(sentence);
        const action = sentence === undefined ? "dropped" : "described";
        warn(context, path, key, action, reason);
    }

    return sentences;
}

/** The sentence that keeps the rule of a removed keyword, if it has one. */
function describeRule(key: string, value: unknown): string | undefined {
    // Zod writes the safe integer limits on every integer: no rule is lost.
    const isSafeLimit =
        typeof value === "number" &&
        Math.abs(value) === Number.MAX_SAFE_INTEGER;
    if (isSafeLimit || value === false || !Object.hasOwn(ruleSentences, key)) {
        return undefined;
    }

    return ruleSentences[key]!.replace("{}", () =>
        typeof value === "string" && key !== "default"
            ? value
            : JSON.stringify(value),
    );
}

/** Says why the provider cannot read one keyword, or `undefined` if it can. */
function whyRemoved(
    node: NodeType,
    key: string,
    context: ContextType,
): string | undefined {
    const { rules } = context;
    const value = node[key];
    const unsupported = `The provider does not support ${key}.`;
    if (key === "definitions" && rules.definitionsAsDefs) return undefined;
    if (!rules.keywords!.includes(key)) return unsupported;

    if (
        key === "format" &&
        rules.formats?.includes(value as string) === false
    ) {
        return `The provider does not support this format.`;
    }
    if (
        key === "pattern" &&
        rules.plainPatterns &&
        typeof value === "string" &&
        /\\[1-9bBk]|\(\?<?[=!]/.test(value.replaceAll("\\\\", ""))
    ) {
        return "The provider rejects backreferences, lookaround and word boundaries.";
    }
    if (
        key === "minItems" &&
        rules.minItemsValues?.includes(value as number) === false
    ) {
        return "The provider accepts a minItems of 0 or 1 only.";
    }
    if (
        (key === "enum" || key === "const") &&
        rules.primitiveValuesOnly &&
        [value].flat().some((one) => typeof one === "object" && one !== null)
    ) {
        return "The provider accepts no object or array here.";
    }
    if (key === "$ref") return whyReferenceRemoved(value, context);
    if (key === "allOf" && !isAcceptedAllOf(value)) {
        return "The provider does not accept these allOf branches.";
    }

    return rules.anyOfStandsAlone || rules.requireEveryProperty
        ? whyUnionConflicts(node, key, rules)
        : undefined;
}

/** Says why a `$ref` cannot be sent. */
function whyReferenceRemoved(
    reference: unknown,
    context: ContextType,
): string | undefined {
    if (typeof reference !== "string" || !reference.startsWith("#")) {
        return "The $ref does not point inside this schema.";
    }

    return context.rules.recursion === "removed" &&
        context.isRecursive(reference)
        ? "The provider does not support a recursive $ref."
        : undefined;
}

/** Reports a recursive `$ref` kept for a provider that may reject it. */
function warnIfRecursive(
    reference: unknown,
    path: string,
    context: ContextType,
): void {
    if (
        context.rules.recursion === "warned" &&
        context.isRecursive(reference as string)
    ) {
        const message =
            "This $ref is recursive: keep the property out of required, or the provider may reject it.";
        warn(context, path, "$ref", "warned", message);
    }
}

/** Whether every branch is a plain constraint of one type. */
function isAcceptedAllOf(value: unknown): boolean {
    if (!Array.isArray(value) || !value.every(isNode)) return false;

    const nested = ["$ref", "anyOf", "allOf", "properties"];
    const types = new Set(value.map((branch) => branch["type"]));
    types.delete(undefined);

    return (
        types.size <= 1 &&
        value.every((branch) => nested.every((key) => !(key in branch)))
    );
}

/** Chooses between `anyOf` and the keywords beside it when both cannot stay. */
function whyUnionConflicts(
    node: NodeType,
    key: string,
    rules: ProviderRulesType,
): string | undefined {
    const branches = node["anyOf"];
    if (!Array.isArray(branches)) return undefined;

    const hasProperties = isNode(node["properties"]);
    if (key === "anyOf") {
        const clashes =
            rules.anyOfStandsAlone ||
            branches.some(
                (branch) => isNode(branch) && isNode(branch["properties"]),
            );
        return hasProperties && clashes
            ? "anyOf cannot sit beside properties."
            : undefined;
    }

    return rules.anyOfStandsAlone && !hasProperties && !annotationKeys.has(key)
        ? `${key} cannot sit beside anyOf.`
        : undefined;
}

/** Converts every schema held by this one. */
function convertChildren(
    node: NodeType,
    path: string,
    depth: number,
    context: ContextType,
): void {
    for (const [key, value] of Object.entries(node)) {
        let children: [string, unknown][] = [];
        if (
            [
                "properties",
                "patternProperties",
                "$defs",
                "definitions",
            ].includes(key) &&
            isNode(value)
        ) {
            children = Object.entries(value).map(([name, child]) => [
                `${key}/${escapeSegment(name)}`,
                child,
            ]);
        } else if (["anyOf", "allOf", "prefixItems"].includes(key)) {
            children = [value]
                .flat()
                .map((child, index) => [`${key}/${index}`, child]);
        } else if (key === "items" || key === "additionalProperties") {
            children = [[key, value]];
        }
        for (const [segment, child] of children) {
            if (isNode(child)) {
                convertNode(child, `${path}/${segment}`, depth + 1, context);
            }
        }
    }
}

/** Moves `definitions` into `$defs` and points the references there. */
function moveDefinitions(
    node: NodeType,
    path: string,
    context: ContextType,
): void {
    if (!context.rules.definitionsAsDefs) return;

    const reference = node["$ref"];
    if (typeof reference === "string") {
        node["$ref"] = reference.replace("#/definitions/", "#/$defs/");
    }
    const { definitions } = node;
    if (!isNode(definitions)) return;

    node["$defs"] = { ...definitions, ...(node["$defs"] as object) };
    delete node["definitions"];
    const message = "Moved definitions into $defs.";
    warn(context, path, "definitions", "rewritten", message);
}

/** Forbids extra properties, and lists every property where that is needed. */
function closeObject(node: NodeType, path: string, context: ContextType): void {
    const { rules } = context;
    const isObject =
        [node["type"]].flat().includes("object") ||
        isNode(node["properties"]) ||
        "additionalProperties" in node;
    if (!rules.closedObjects || !isObject || "$ref" in node) return;

    const extra = node["additionalProperties"];
    if (extra !== false) {
        node["additionalProperties"] = false;
        const isSchema = isNode(extra);
        const message = isSchema
            ? "Removed the schema of extra properties: only listed ones are allowed."
            : "Set additionalProperties to false.";
        const action = isSchema ? "dropped" : "rewritten";
        warn(context, path, "additionalProperties", action, message);
    }
    if (!rules.requireEveryProperty) return;

    if (!("type" in node || "anyOf" in node)) node["type"] = "object";
    const { properties } = node;
    if (!isNode(properties)) return;

    const names = Object.keys(properties);
    const required = new Set(
        Array.isArray(node["required"]) ? node["required"] : [],
    );
    for (const name of names) {
        const property = properties[name];
        if (required.has(name) || !isNode(property)) continue;

        allowNull(property);
        const message = "Optional, so it is required and accepts null.";
        const propertyPath = `${path}/properties/${escapeSegment(name)}`;
        warn(context, propertyPath, "type", "rewritten", message);
    }
    node["required"] = names;
}

/** Makes a schema accept null. */
function allowNull(node: NodeType): void {
    const limits = Object.keys(node).filter((key) => !annotationKeys.has(key));
    if (limits.length === 0) return;

    if (
        "$ref" in node ||
        "allOf" in node ||
        !["type", "enum", "const", "anyOf"].some((key) => key in node)
    ) {
        const branch = Object.fromEntries(
            limits.map((key) => [key, node[key]]),
        );
        for (const key of limits) delete node[key];
        node["anyOf"] = [branch, { type: "null" }];
        return;
    }

    const types = [node["type"]].flat();
    if (node["type"] !== undefined && !types.includes("null")) {
        node["type"] = [...types, "null"];
    }
    if ("const" in node && node["const"] !== null) {
        node["enum"] = [node["const"], null];
        delete node["const"];
    }
    const { enum: values, anyOf } = node;
    if (Array.isArray(values) && !values.includes(null)) values.push(null);
    if (
        Array.isArray(anyOf) &&
        !anyOf.some(
            (branch) =>
                isNode(branch) && [branch["type"]].flat().includes("null"),
        )
    ) {
        anyOf.push({ type: "null" });
    }
}

/** Moves a `$ref` that has neighbours into an `anyOf` of its own. */
function wrapReference(
    node: NodeType,
    path: string,
    context: ContextType,
): void {
    const { rules } = context;
    if (
        !rules.refStandsAlone ||
        (path === "" && rules.objectRoot) ||
        !("$ref" in node) ||
        "anyOf" in node ||
        Object.keys(node).every((key) => key.startsWith("$"))
    ) {
        return;
    }
    node["anyOf"] = [{ $ref: node["$ref"] }];
    delete node["$ref"];
}

/** Adds one schema to the totals the limits are checked against. */
function countNode(node: NodeType, path: string, context: ContextType): void {
    const { counts, rules } = context;
    if (Array.isArray(node["enum"])) counts.enumValues += node["enum"].length;
    if (rules.requireItems && [node["type"]].flat().includes("array")) {
        if (!isNode(node["items"])) {
            const message = "The provider may reject an array without items.";
            warn(context, path, "items", "warned", message);
        }
    }
    const { properties } = node;
    if (!isNode(properties)) return;

    const required = new Set(
        Array.isArray(node["required"]) ? node["required"] : [],
    );
    for (const [name, property] of Object.entries(properties)) {
        counts.properties += 1;
        if (!required.has(name)) counts.optional += 1;
        if (
            isNode(property) &&
            (Array.isArray(property["anyOf"]) ||
                Array.isArray(property["type"]))
        ) {
            counts.unions += 1;
        }
    }
}

/** Warns for each provider limit the whole schema passes. */
function checkLimits(context: ContextType): void {
    const { counts, rules } = context;
    const limits = [
        ["nesting", "levels", counts.depth, rules.maximumDepth],
        [
            "properties",
            "properties",
            counts.properties,
            rules.maximumProperties,
        ],
        ["enum", "enum values", counts.enumValues, rules.maximumEnumValues],
        [
            "required",
            "optional properties",
            counts.optional,
            rules.maximumOptional,
        ],
        ["anyOf", "union properties", counts.unions, rules.maximumUnions],
    ] as const;
    for (const [keyword, noun, count, maximum] of limits) {
        if (maximum === undefined || count <= maximum) continue;

        const message = `${count} ${noun}; the provider may reject more than ${maximum}.`;
        context.warnings.push({
            path: "",
            keyword,
            action: "warned",
            message,
        });
    }
}

/** Warns for a root that does not describe the arguments of a tool. */
function checkRoot(
    root: NodeType,
    isAnyRootAllowed: boolean,
    context: ContextType,
): void {
    const isObject =
        root["type"] === "object" &&
        !(context.rules.objectRoot && "anyOf" in root);
    if (isObject || isAnyRootAllowed) return;

    context.warnings.push({
        path: "",
        keyword: "type",
        action: "warned",
        message:
            "The root should be an object without anyOf, or the provider may reject it.",
    });
}

/** Whether a local reference leads back to itself. */
function isRecursiveReference(reference: string, root: NodeType): boolean {
    const references = new Set([reference]);
    for (const current of references) {
        const pending: unknown[] = [resolvePointer(current, root)];
        while (pending.length > 0) {
            const value = pending.pop();
            if (typeof value !== "object" || value === null) continue;

            const inner = (value as NodeType)["$ref"];
            if (inner === reference) return true;
            if (typeof inner === "string") references.add(inner);
            for (const child of Object.values(value)) pending.push(child);
        }
    }

    return false;
}

/** The value a `#/…` pointer names, or `undefined`. */
function resolvePointer(reference: string, root: NodeType): unknown {
    let value: unknown = root;
    for (const segment of reference.split("/").slice(1)) {
        const name = segment.replaceAll("~1", "/").replaceAll("~0", "~");
        if (!isNode(value) && !Array.isArray(value)) return undefined;
        value = (value as NodeType)[name];
    }

    return value;
}

/** Escapes a name for use in a JSON Pointer. */
function escapeSegment(name: string): string {
    return name.replaceAll("~", "~0").replaceAll("/", "~1");
}

/** Records one change at a keyword. */
function warn(
    context: ContextType,
    path: string,
    keyword: string,
    action: ToolSchemaWarningType["action"],
    message: string,
): void {
    context.warnings.push({
        path: `${path}/${keyword}`,
        keyword,
        action,
        message,
    });
}

/** Whether `value` is an object that can hold keywords. */
function isNode(value: unknown): value is NodeType {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
