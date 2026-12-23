import {
    checkPrintable,
    isBlank,
    isFlowMark,
    refuse,
    skipSpaces,
    type YamlCursorType,
} from "./yaml-cursor.util.js";
import type { YamlPropertiesType } from "./yaml-node.util.js";

const coreTagPattern =
    /^(?:!!(?=[a-z]+$)|!<tag:yaml\.org,2002:(?=[a-z]+>$))(str|int|float|bool|null|map|seq)>?$/;

/** Reads the anchor and the tag that stand here on the current line. */
export function readProperties(
    cursor: YamlCursorType,
    isFlow: boolean,
): YamlPropertiesType {
    const properties: YamlPropertiesType = {};
    for (;;) {
        skipSpaces(cursor);
        const character = cursor.text[cursor.position];
        if (character === "&") {
            cursor.position++;
            addProperty(cursor, properties, "anchor", readName(cursor));
        } else if (character === "!") {
            addProperty(cursor, properties, "tag", readTag(cursor));
        } else {
            return properties;
        }

        const next = cursor.text[cursor.position];
        if (!isBlank(next) && !(isFlow && isFlowMark(next))) {
            refuse(cursor, "a space must follow an anchor or a tag");
        }
    }
}

/** Sets an anchor or a tag, and refuses a second one. */
export function addProperty(
    cursor: YamlCursorType,
    properties: YamlPropertiesType,
    name: keyof YamlPropertiesType,
    value: string | undefined,
): void {
    if (value === undefined) return;
    if (properties[name] !== undefined) {
        refuse(cursor, `a value has two ${name}s`);
    }

    properties[name] = value;
}

/** Reads the name of an anchor or an alias. */
export function readName(cursor: YamlCursorType): string {
    const start = cursor.position;
    for (;;) {
        const character = cursor.text[cursor.position];
        if (isBlank(character) || isFlowMark(character)) break;
        cursor.position++;
    }

    if (cursor.position === start) refuse(cursor, "a name is missing");
    const name = cursor.text.slice(start, cursor.position);
    checkPrintable(cursor, name);
    return name;
}

/** Reads a tag and gives its short name; only the core tags are known. */
function readTag(cursor: YamlCursorType): string {
    const start = cursor.position;
    // The long form `!<...>` holds a comma, which else ends a tag.
    const isLong = cursor.text[start + 1] === "<";
    for (;;) {
        const character = cursor.text[cursor.position];
        if (isBlank(character) || (!isLong && isFlowMark(character))) break;
        cursor.position++;
    }

    const tag = cursor.text.slice(start, cursor.position);
    if (tag === "!") return tag;

    const name = coreTagPattern.exec(tag)?.[1];
    if (name === undefined) {
        refuse(cursor, `the tag ${tag.slice(0, 40)} is not read`);
    }

    return name;
}
