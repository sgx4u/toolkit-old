import { decodeQueryText } from "../utils/percent.util.js";
import type {
    ParseQueryStringArgumentsType,
    QueryParsedType,
    QueryParsedValueType,
} from "./parse-query-string.type.js";

/** The values collected for one name. */
type LeafType = { values: string[]; isList: boolean };

/** The names collected so far. A map has no prototype to reach. */
type TreeType = Map<string, LeafType | TreeType>;

/** The settings of one call with their defaults. */
type ReadSettingsType = Required<
    Omit<ParseQueryStringArgumentsType, "text" | "nested">
> & { nested: "bracket" | undefined };

/**
 * Parses a query string into an object.
 *
 * Pairs are read as `URLSearchParams` reads them: `+` is a space and a broken
 * escape stays as it is. A name that appears once gives a string and a name
 * that repeats gives a list. A pair without `=` has an empty value. With
 * `nested`, `a[b]=1` gives an object, `a[]=1` a list, and keys `0`, `1` and so
 * on a list; a name with unmatched brackets stays as written, and of a value
 * and an object under one name the later one wins. A pair named `__proto__`
 * is left out, and so is a nested key `__proto__`, `constructor` or
 * `prototype`, so the result cannot reach a prototype. A query with more
 * pairs than `maximumKeys`, or a name deeper than `maximumDepth`, gives
 * `undefined`, and so does a name deeper than 1,000 keys whatever the limit.
 *
 * @throws {RangeError} When `maximumDepth` or `maximumKeys` is not a positive
 * integer or `Infinity`.
 * @example
 * parseQueryString("?q=a+b&tag=x&tag=y") // { q: "a b", tag: ["x", "y"] }
 * parseQueryString({ text: "page=2&id=007", parseNumbers: true }) // { page: 2, id: "007" }
 * parseQueryString({ text: "filter[status]=open", nested: "bracket" }) // { filter: { status: "open" } }
 * @see {@link formatQueryString} Writes an object as a query string.
 */
export function parseQueryString(
    input: string | ParseQueryStringArgumentsType,
): QueryParsedType | undefined {
    const {
        text,
        arrayFormat = "repeat",
        nested,
        parseNumbers = false,
        parseBooleans = false,
        maximumDepth = 5,
        maximumKeys = 1000,
    } = typeof input === "string" ? { text: input } : input;
    assertLimit({ name: "maximumDepth", value: maximumDepth });
    assertLimit({ name: "maximumKeys", value: maximumKeys });
    const settings: ReadSettingsType = {
        arrayFormat,
        nested,
        parseNumbers,
        parseBooleans,
        maximumDepth,
        maximumKeys,
    };

    const pairs = text
        .replace(/^\?/, "")
        .split("&")
        .filter((pair) => pair !== "");
    if (pairs.length > maximumKeys) return undefined;

    const tree: TreeType = new Map();
    for (const pair of pairs) {
        if (!addPair({ tree, pair, settings })) return undefined;
    }

    return buildObject(tree, settings);
}

/** Refuses a limit that is not a positive integer or `Infinity`. */
function assertLimit({ name, value }: { name: string; value: number }): void {
    if (value === Infinity || (Number.isInteger(value) && value > 0)) return;

    throw new RangeError(
        `parseQueryString: ${name} must be a positive integer or Infinity, received ${value}`,
    );
}

/** Adds one pair to the tree, or gives `false` when its name is too deep. */
function addPair({
    tree,
    pair,
    settings,
}: {
    tree: TreeType;
    pair: string;
    settings: ReadSettingsType;
}): boolean {
    const equals = pair.indexOf("=");
    const name = decodeQueryText(equals === -1 ? pair : pair.slice(0, equals));
    const raw = equals === -1 ? "" : pair.slice(equals + 1);
    const values = (
        settings.arrayFormat === "comma" ? raw.split(",") : [raw]
    ).map(decodeQueryText);
    const { path, isList } = readName({ name, settings });

    // Deeper names would overflow the stack when the object is built.
    if (path.length - 1 > Math.min(settings.maximumDepth, 1000)) return false;
    const isUnsafe = path.some(
        (key) =>
            key === "__proto__" ||
            (path.length > 1 && (key === "constructor" || key === "prototype")),
    );
    if (!isUnsafe) {
        addValues({
            tree,
            path,
            values,
            isList: isList || values.length > 1,
        });
    }

    return true;
}

/** Splits a name into its keys and tells whether it ends in `[]`. */
function readName({
    name,
    settings,
}: {
    name: string;
    settings: ReadSettingsType;
}): { path: string[]; isList: boolean } {
    const whole = { path: [name], isList: false };
    if (settings.nested !== "bracket") {
        return settings.arrayFormat === "bracket" && name.endsWith("[]")
            ? { path: [name.slice(0, -2)], isList: true }
            : whole;
    }

    let position = name.indexOf("[");
    if (position <= 0 || !name.endsWith("]")) return whole;

    const path = [name.slice(0, position)];
    while (position < name.length) {
        const close = name.indexOf("]", position);
        const key = name.slice(position + 1, close);
        if (name[position] !== "[" || key.includes("[")) return whole;
        position = close + 1;
        if (key === "") {
            return position === name.length ? { path, isList: true } : whole;
        }
        path.push(key);
    }

    return { path, isList: false };
}

/** Puts the values under their keys, making the objects on the way. */
function addValues({
    tree,
    path,
    values,
    isList,
}: {
    tree: TreeType;
    path: string[];
    values: string[];
    isList: boolean;
}): void {
    let branch = tree;
    for (const key of path.slice(0, -1)) {
        let next = branch.get(key);
        if (!(next instanceof Map)) {
            next = new Map();
            branch.set(key, next);
        }
        branch = next;
    }

    const last = path.at(-1)!;
    const leaf = branch.get(last);
    if (leaf === undefined || leaf instanceof Map) {
        branch.set(last, { values, isList });
        return;
    }
    for (const value of values) leaf.values.push(value);
    leaf.isList = true;
}

/** Turns the tree into a plain object. */
function buildObject(
    tree: TreeType,
    settings: ReadSettingsType,
): QueryParsedType {
    return Object.fromEntries(
        [...tree].map(([key, value]) => [key, buildValue(value, settings)]),
    );
}

/** Turns one branch or leaf into its value. */
function buildValue(
    node: LeafType | TreeType,
    settings: ReadSettingsType,
): QueryParsedValueType {
    if (!(node instanceof Map)) {
        const values = node.values.map((value) => readValue(value, settings));

        return node.isList ? values : values[0]!;
    }

    const object = buildObject(node, settings);
    const isIndexed = [...node.keys()].every(
        (key) => /^(?:0|[1-9]\d*)$/.test(key) && Number(key) < node.size,
    );

    // Index keys of an object are listed in number order.
    return isIndexed ? Object.values(object) : object;
}

/** Turns a text into a number or a boolean when the settings ask for it. */
function readValue(
    text: string,
    { parseNumbers, parseBooleans }: ReadSettingsType,
): string | number | boolean {
    if (parseBooleans && (text === "true" || text === "false")) {
        return text === "true";
    }
    const number = Number(text);
    if (parseNumbers && Number.isFinite(number) && String(number) === text) {
        return number;
    }

    return text;
}
