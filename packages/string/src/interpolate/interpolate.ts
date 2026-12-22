import { safeString } from "../utils/text-value.util.js";
import type { InterpolateArgumentsType } from "./interpolate.type.js";

/**
 * Replaces `{name}` or `{{name}}` placeholders with string values.
 *
 * A key is one or more ASCII letters, digits or underscores, and in
 * `{{name}}` it may have spaces around it, as in `{{ name }}`. A missing
 * key becomes an empty string, or stays as the placeholder when `missing`
 * is `"keep"`. Present values are written with `String`. Nothing throws
 * and the `values` object is not mutated.
 *
 * @example
 * interpolate({ template: "Hi {name}", values: { name: "Ada" } }) // "Hi Ada"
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
        if (Object.hasOwn(values, key)) {
            result += safeString(values[key]);
        } else if (missing === "keep") {
            result += template.slice(start, end);
        }

        index = end;
    }

    return result;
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

/** The index after the key, or `undefined` when no key starts here. */
function readKeyEnd({
    template,
    start,
}: {
    template: string;
    start: number;
}): number | undefined {
    let index = start;
    while (index < template.length && isKeyCharacter(template.charAt(index))) {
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
