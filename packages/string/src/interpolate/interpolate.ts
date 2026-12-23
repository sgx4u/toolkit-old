import { safeString } from "../utils/text-value.util.js";
import type { InterpolateArgumentsType } from "./interpolate.type.js";

/**
 * Replaces `{name}` or `{{name}}` placeholders with string values.
 *
 * A key is one or more ASCII letters, digits or underscores, or several of
 * those joined by dots, such as `user.name` or `items.0`, which reads into
 * nested values. An own property with the whole key comes first. Only own
 * properties are read at every step. In `{{name}}` the key may have spaces
 * around it, as in `{{ name }}`. A missing
 * key becomes an empty string, or stays as the placeholder when `missing`
 * is `"keep"`. Present values are written with `String`. Nothing throws
 * and the `values` object is not mutated.
 *
 * @example
 * interpolate({ template: "Hi {name}", values: { name: "Ada" } }) // "Hi Ada"
 * interpolate({ template: "Hi {user.name}", values: { user: { name: "Ada" } } }) // "Hi Ada"
 * interpolate({ template: "Hi {name}", values: {} }) // "Hi "
 * interpolate({ template: "Hi {name}", values: {}, missing: "keep" }) // "Hi {name}"
 * interpolate({ template: "Hi {{name}}", values: { name: "Ada" }, pattern: "double-curly" }) // "Hi Ada"
 * @see {@link formatSprintf} Formats a template with `%s` specifiers.
 */
export function interpolate(input: InterpolateArgumentsType): string {
    return fillTemplate({
        template: input.template,
        pattern: input.pattern ?? "curly",
        missing: input.missing ?? "empty",
        values: input.values,
    });
}

/** The template with placeholders replaced. */
function fillTemplate({
    template,
    pattern,
    missing,
    values,
}: {
    template: string;
    pattern: "curly" | "double-curly";
    missing: "empty" | "keep";
    values: Record<string, unknown>;
}): string {
    const isDoubleCurly = pattern === "double-curly";
    const opener = isDoubleCurly ? "{{" : "{";
    const closer = isDoubleCurly ? "}}" : "}";
    let result = "";
    let index = 0;
    while (index < template.length) {
        const start = template.indexOf(opener, index);
        if (start === -1) {
            result += template.slice(index);
            break;
        }

        result += template.slice(index, start);
        const keyStart = isDoubleCurly
            ? skipSpaces({ template, start: start + opener.length })
            : start + opener.length;
        const keyEnd = readKeyEnd({ template, start: keyStart });
        const closerStart =
            keyEnd !== undefined && isDoubleCurly
                ? skipSpaces({ template, start: keyEnd })
                : keyEnd;
        if (
            closerStart === undefined ||
            !template.startsWith(closer, closerStart)
        ) {
            result += template.charAt(start);
            index = start + 1;
            continue;
        }

        const key = template.slice(keyStart, keyEnd);
        const end = closerStart + closer.length;
        const found = readValue(values, key);
        if (found !== undefined) {
            result += safeString(found.value);
        } else if (missing === "keep") {
            result += template.slice(start, end);
        }

        index = end;
    }

    return result;
}

/**
 * The value of `key`, or of the dotted path it names, when every step is an
 * own property.
 */
function readValue(
    values: Record<string, unknown>,
    key: string,
): { value: unknown } | undefined {
    if (Object.hasOwn(values, key)) return { value: values[key] };

    let value: unknown = values;
    for (const name of key.split(".")) {
        const isHolder =
            (typeof value === "object" && value !== null) ||
            typeof value === "function";
        if (!isHolder || !Object.hasOwn(value as object, name)) {
            return undefined;
        }
        value = (value as Record<string, unknown>)[name];
    }

    return { value };
}

/** The first index at or after `start` that is not a space. */
function skipSpaces({
    template,
    start,
}: {
    template: string;
    start: number;
}): number {
    let index = start;
    while (template.charAt(index) === " ") index += 1;

    return index;
}

/**
 * The index after the key, or `undefined` when no key starts here. A dot
 * belongs to the key only between two of its characters.
 */
function readKeyEnd({
    template,
    start,
}: {
    template: string;
    start: number;
}): number | undefined {
    let index = start;
    while (
        isKeyCharacter(template.charAt(index)) ||
        (index > start &&
            template.charAt(index) === "." &&
            isKeyCharacter(template.charAt(index + 1)))
    ) {
        index += 1;
    }

    if (index === start) return undefined;

    return index;
}

/** Whether `character` is an ASCII letter, digit or underscore. */
function isKeyCharacter(character: string): boolean {
    return (
        (character >= "A" && character <= "Z") ||
        (character >= "a" && character <= "z") ||
        (character >= "0" && character <= "9") ||
        character === "_"
    );
}
