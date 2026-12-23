import { maximumKeyLength } from "../constants/limit.constant.js";
import type { YamlValueType } from "../types/yaml-value.type.js";
import {
    isBlank,
    isDocumentMark,
    isFlowMark,
    refuse,
    skipComment,
    skipSpaces,
    takeBreak,
    type YamlCursorType,
} from "./yaml-cursor.util.js";
import {
    addEntry,
    createAlias,
    createAliasKey,
    createKey,
    createMap,
    createScalar,
    openCollection,
    type YamlPropertiesType,
    type YamlScalarType,
} from "./yaml-node.util.js";
import { readName, readProperties } from "./yaml-properties.util.js";
import { readPlain, readQuoted } from "./yaml-scalar.util.js";

/** One item inside `[]` or `{}`, before it is used as a key or a value. */
type FlowItemType = {
    properties: YamlPropertiesType;
    scalar?: YamlScalarType;
    alias?: string;
    collection?: YamlValueType;
};

/** Reads a `[]` list or a `{}` map that starts here. */
export function readFlowCollection(
    cursor: YamlCursorType,
    parentIndent: number,
    properties: YamlPropertiesType,
): YamlValueType {
    return cursor.text[cursor.position] === "["
        ? readFlowList(cursor, parentIndent, properties)
        : readFlowMap(cursor, parentIndent, properties);
}

/** Reads a `[]` list; `key: value` inside it is a map of one entry. */
function readFlowList(
    cursor: YamlCursorType,
    parentIndent: number,
    properties: YamlPropertiesType,
): YamlValueType {
    const close = openCollection<YamlValueType[]>(cursor, properties, "seq");
    const list: YamlValueType[] = [];
    cursor.position++;
    while (!takeEnd(cursor, parentIndent, "]")) {
        const { line, position } = cursor;
        const item = readFlowItem(cursor, parentIndent);
        const itemEnd = cursor.position;
        skipSpaces(cursor);
        if (isColon(cursor, item)) {
            if (cursor.line !== line) refuse(cursor, "a key spans lines");
            if (cursor.position - position > maximumKeyLength) {
                refuse(cursor, "a key is too long");
            }

            const closePair = openCollection(cursor, {}, "map");
            const map = createMap();
            readFlowEntry(cursor, parentIndent, map, item);
            list.push(closePair(map.value));
        } else {
            cursor.position = itemEnd;
            list.push(toValue(cursor, item));
        }

        takeSeparator(cursor, parentIndent, "]");
    }

    return close(list);
}

/** Reads a `{}` map. */
function readFlowMap(
    cursor: YamlCursorType,
    parentIndent: number,
    properties: YamlPropertiesType,
): YamlValueType {
    const close = openCollection(cursor, properties, "map");
    const map = createMap();
    cursor.position++;
    while (!takeEnd(cursor, parentIndent, "}")) {
        const item = readFlowItem(cursor, parentIndent);
        skipFlowSpace(cursor, parentIndent);
        readFlowEntry(cursor, parentIndent, map, item);
        takeSeparator(cursor, parentIndent, "}");
    }

    return close(map.value);
}

/** Moves past space and reports whether the closing mark was taken. */
function takeEnd(
    cursor: YamlCursorType,
    parentIndent: number,
    mark: string,
): boolean {
    skipFlowSpace(cursor, parentIndent);
    if (cursor.text[cursor.position] !== mark) return false;

    cursor.position++;
    return true;
}

/** Moves past spaces, comments and line breaks inside `[]` or `{}`. */
function skipFlowSpace(cursor: YamlCursorType, parentIndent: number): void {
    for (;;) {
        skipSpaces(cursor);
        skipComment(cursor);
        if (cursor.text[cursor.position] !== "\n") return;

        takeBreak(cursor);
        if (isDocumentMark(cursor.text, cursor.position)) {
            refuse(cursor, "[] or {} is not closed before a document mark");
        }

        while (cursor.text[cursor.position] === " ") cursor.position++;
        const indent = cursor.position - cursor.lineStart;
        skipSpaces(cursor);
        const character = cursor.text[cursor.position];
        if (
            indent <= parentIndent &&
            character !== "\n" &&
            character !== "#" &&
            character !== undefined
        ) {
            refuse(cursor, "a line inside [] or {} is not indented enough");
        }
    }
}

/** Reads one scalar, alias, list or map inside `[]` or `{}`. */
function readFlowItem(
    cursor: YamlCursorType,
    parentIndent: number,
): FlowItemType {
    const properties = readProperties(cursor, true);
    if (properties.anchor !== undefined || properties.tag !== undefined) {
        skipFlowSpace(cursor, parentIndent);
    }

    const character = cursor.text[cursor.position];
    if (character === undefined) refuse(cursor, "[] or {} is not closed");
    if (character === "[" || character === "{") {
        return {
            properties,
            collection: readFlowCollection(cursor, parentIndent, properties),
        };
    }

    if (character === "*") {
        if (properties.anchor !== undefined || properties.tag !== undefined) {
            refuse(cursor, "an alias cannot have an anchor or a tag");
        }

        cursor.position++;
        return { properties, alias: readName(cursor) };
    }

    if (character === '"' || character === "'") {
        const text = readQuoted(cursor, parentIndent);
        return { properties, scalar: { text, isPlain: false } };
    }

    // An anchor or a tag may stand before an empty value.
    const isEmpty =
        (properties.anchor !== undefined || properties.tag !== undefined) &&
        (character === "," ||
            character === "]" ||
            character === "}" ||
            (character === ":" && isBlank(cursor.text[cursor.position + 1])));
    const text = isEmpty ? "" : readPlain(cursor, parentIndent, true);
    return { properties, scalar: { text, isPlain: true } };
}

/** Reports whether a `:` here ends a key inside `[]` or `{}`. */
function isColon(cursor: YamlCursorType, item: FlowItemType): boolean {
    if (cursor.text[cursor.position] !== ":") return false;

    const next = cursor.text[cursor.position + 1];
    // After quoted text or a closing mark, the value may touch the colon.
    return isBlank(next) || isFlowMark(next) || item.scalar?.isPlain !== true;
}

/** Reads the colon and value after a key, and adds the entry. */
function readFlowEntry(
    cursor: YamlCursorType,
    parentIndent: number,
    map: ReturnType<typeof createMap>,
    item: FlowItemType,
): void {
    if (item.collection !== undefined) refuse(cursor, "a key must be text");

    const key =
        item.alias === undefined
            ? createKey(cursor, item.properties, item.scalar!)
            : createAliasKey(cursor, item.alias);
    let value: YamlValueType = null;
    if (isColon(cursor, item)) {
        cursor.position++;
        skipFlowSpace(cursor, parentIndent);
        const character = cursor.text[cursor.position];
        if (character !== "," && character !== "}" && character !== "]") {
            value = toValue(cursor, readFlowItem(cursor, parentIndent));
        }
    }

    const isMerge =
        item.scalar?.isPlain === true &&
        item.properties.tag === undefined &&
        key === "<<";
    addEntry(cursor, map, key, value, isMerge);
}

/** Gives an item its value. */
function toValue(cursor: YamlCursorType, item: FlowItemType): YamlValueType {
    if (item.collection !== undefined) return item.collection;
    if (item.alias !== undefined) return createAlias(cursor, item.alias);
    return createScalar(cursor, item.properties, item.scalar!);
}

/** Requires a comma or the closing mark after an item. */
function takeSeparator(
    cursor: YamlCursorType,
    parentIndent: number,
    mark: string,
): void {
    skipFlowSpace(cursor, parentIndent);
    const character = cursor.text[cursor.position];
    if (character === ",") cursor.position++;
    else if (character === undefined) refuse(cursor, "[] or {} is not closed");
    else if (character !== mark) refuse(cursor, `expected , or ${mark}`);
}
