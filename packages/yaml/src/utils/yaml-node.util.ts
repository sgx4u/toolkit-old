import { maximumDepth } from "../constants/depth.constant.js";
import { maximumAliasSize } from "../constants/limit.constant.js";
import type { YamlValueType } from "../types/yaml-value.type.js";
import { refuse, type YamlCursorType } from "./yaml-cursor.util.js";

/** The anchor and the tag written before a value. */
export type YamlPropertiesType = {
    /** The name after `&`. */
    anchor?: string;
    /** The short name of a core tag, or `"!"`. */
    tag?: string;
};

/** A scalar as written, before it is given a type. */
export type YamlScalarType = {
    /** Its text. */
    text: string;
    /** Whether it has no quotes and is not a block. */
    isPlain: boolean;
};

/** The keys a map has already, to refuse a repeat. */
export type YamlMapType = {
    /** The map. */
    value: { [key: string]: YamlValueType };
    /** The keys that came from `<<`, which a written key may replace. */
    merged: Set<string>;
    /** Whether `<<` was read. */
    hasMerge: boolean;
};

const integerPattern = /^(?:[-+]?[0-9]+|0o[0-7]+|0x[0-9a-fA-F]+)$/;
const floatPattern =
    /^[-+]?(?:\.[0-9]+|[0-9]+(?:\.[0-9]*)?)(?:[eE][-+]?[0-9]+)?$/;
const infinityPattern = /^[-+]?\.(?:inf|Inf|INF)$/;
const notNumberPattern = /^\.(?:nan|NaN|NAN)$/;
const nullPattern = /^(?:|~|null|Null|NULL)$/;
const booleanPattern = /^(?:true|True|TRUE|false|False|FALSE)$/;

/** Gives a scalar its type, applies its tag and records its anchor. */
export function createScalar(
    cursor: YamlCursorType,
    { anchor, tag }: YamlPropertiesType,
    { text, isPlain }: YamlScalarType,
): YamlValueType {
    let value: YamlValueType;
    if (tag === undefined) {
        value = isPlain ? resolvePlain(cursor, text) : text;
    } else {
        value = resolveTagged(cursor, tag, text);
    }

    const size = 1 + text.length;
    cursor.size += size;
    if (anchor !== undefined) {
        cursor.anchors.set(anchor, { value, size, height: 0 });
    }

    return value;
}

/** Reads plain text by the core schema of YAML 1.2. */
function resolvePlain(cursor: YamlCursorType, text: string): YamlValueType {
    if (nullPattern.test(text)) return null;
    if (booleanPattern.test(text)) return text[0] === "t" || text[0] === "T";
    if (integerPattern.test(text)) return readInteger(cursor, text);
    if (floatPattern.test(text)) {
        const number = Number(text);
        if (!Number.isFinite(number)) refuse(cursor, "a number is too large");
        return number;
    }

    if (infinityPattern.test(text)) {
        return text[0] === "-" ? -Infinity : Infinity;
    }

    return notNumberPattern.test(text) ? Number.NaN : text;
}

/** Reads a whole number, and refuses one that a number cannot hold exactly. */
function readInteger(cursor: YamlCursorType, text: string): number {
    const number = Number(text);
    if (!Number.isSafeInteger(number)) {
        refuse(cursor, "a whole number is too large to read exactly");
    }

    return number;
}

/** Reads a scalar that carries a core tag. */
function resolveTagged(
    cursor: YamlCursorType,
    tag: string,
    text: string,
): YamlValueType {
    if (tag === "!" || tag === "str") return text;

    const isMatch =
        (tag === "null" && nullPattern.test(text)) ||
        (tag === "bool" && booleanPattern.test(text)) ||
        (tag === "int" && integerPattern.test(text)) ||
        (tag === "float" &&
            (floatPattern.test(text) ||
                infinityPattern.test(text) ||
                notNumberPattern.test(text)));
    if (!isMatch) refuse(cursor, `the value does not fit the tag !!${tag}`);

    return resolvePlain(cursor, text);
}

/** Gives the value of an alias: a copy of what the anchor holds. */
export function createAlias(
    cursor: YamlCursorType,
    name: string,
): YamlValueType {
    const anchor = cursor.anchors.get(name);
    if (anchor === undefined)
        refuse(cursor, `no anchor is named ${name.slice(0, 40)}`);
    if (anchor === null) refuse(cursor, "an alias stands inside its anchor");

    cursor.aliasSize += anchor.size;
    cursor.size += anchor.size;
    if (cursor.aliasSize > maximumAliasSize) {
        refuse(cursor, "the aliases expand to too much data");
    }

    if (cursor.depth + anchor.height > maximumDepth) {
        refuse(cursor, "the nesting is too deep");
    }

    cursor.deepest = Math.max(cursor.deepest, cursor.depth + anchor.height);
    return copyValue(anchor.value);
}

/** Copies lists and maps, so no two places of a result share one. */
function copyValue(value: YamlValueType): YamlValueType {
    if (Array.isArray(value)) return value.map(copyValue);
    if (value === null || typeof value !== "object") return value;

    const copy: { [key: string]: YamlValueType } = {};
    for (const key of Object.keys(value)) {
        setKey(copy, key, copyValue(value[key]!));
    }

    return copy;
}

/** Sets an own key, `__proto__` included. */
function setKey(
    target: { [key: string]: YamlValueType },
    key: string,
    value: YamlValueType,
): void {
    if (key === "__proto__") {
        Object.defineProperty(target, key, {
            value,
            writable: true,
            enumerable: true,
            configurable: true,
        });
    } else {
        target[key] = value;
    }
}

/**
 * Starts a list or a map. The returned function ends it, checks the depth and
 * records the anchor.
 */
export function openCollection<Value extends YamlValueType>(
    cursor: YamlCursorType,
    { anchor, tag }: YamlPropertiesType,
    kind: "map" | "seq",
): (value: Value) => Value {
    if (tag !== undefined && tag !== "!" && tag !== kind) {
        refuse(cursor, `the value does not fit the tag !!${tag}`);
    }

    cursor.depth++;
    if (cursor.depth > maximumDepth) refuse(cursor, "the nesting is too deep");

    const { depth, deepest, size } = cursor;
    cursor.deepest = depth;
    cursor.size++;
    if (anchor !== undefined) cursor.anchors.set(anchor, null);

    return (value) => {
        if (anchor !== undefined) {
            cursor.anchors.set(anchor, {
                value,
                size: cursor.size - size,
                height: cursor.deepest - depth + 1,
            });
        }

        cursor.deepest = Math.max(cursor.deepest, deepest);
        cursor.depth--;
        return value;
    };
}

/** Creates an empty map. */
export function createMap(): YamlMapType {
    return { value: {}, merged: new Set(), hasMerge: false };
}

/** Turns a scalar that is used as a key into its text. */
export function createKey(
    cursor: YamlCursorType,
    properties: YamlPropertiesType,
    scalar: YamlScalarType,
): string {
    const value = createScalar(cursor, properties, scalar);
    if (typeof value === "string") return value;
    if (value === null || String(value) !== scalar.text) {
        refuse(cursor, "quote a key that is empty, null or an unusual number");
    }

    return scalar.text;
}

/** Turns an alias that is used as a key into its text. */
export function createAliasKey(cursor: YamlCursorType, name: string): string {
    const value = createAlias(cursor, name);
    if (typeof value !== "string") refuse(cursor, "a key must be text");
    return value;
}

/** Adds one entry to a map. `isMerge` marks a plain, untagged `<<` key. */
export function addEntry(
    cursor: YamlCursorType,
    map: YamlMapType,
    key: string,
    value: YamlValueType,
    isMerge: boolean,
): void {
    if (isMerge && cursor.hasMergeKeys) {
        mergeMaps(cursor, map, value);
        return;
    }

    if (Object.hasOwn(map.value, key) && !map.merged.delete(key)) {
        refuse(
            cursor,
            `the key ${JSON.stringify(key.slice(0, 40))} is repeated`,
        );
    }

    setKey(map.value, key, value);
}

/** Adds the keys of a map, or of a list of maps, that are not there yet. */
function mergeMaps(
    cursor: YamlCursorType,
    map: YamlMapType,
    value: YamlValueType,
): void {
    if (map.hasMerge) refuse(cursor, 'the key "<<" is repeated');
    map.hasMerge = true;
    for (const source of Array.isArray(value) ? value : [value]) {
        if (
            source === null ||
            typeof source !== "object" ||
            Array.isArray(source)
        ) {
            refuse(cursor, "<< takes a map or a list of maps");
        }

        for (const key of Object.keys(source)) {
            if (Object.hasOwn(map.value, key)) continue;
            setKey(map.value, key, source[key]!);
            map.merged.add(key);
        }
    }
}
