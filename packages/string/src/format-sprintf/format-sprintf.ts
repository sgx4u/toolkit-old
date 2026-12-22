import { safeJson, safeNumber, safeString } from "../utils/text-value.util.js";
import type { FormatSprintfArgumentsType } from "./format-sprintf.type.js";

const valueSpecifiers: ReadonlySet<string> = new Set(["s", "d", "i", "f", "j"]);

/** One specifier read from a template. */
type ParsedSpecifierType = {
    kind: "percent" | "value";
    specifier?: string;
    argumentIndex?: number;
    end: number;
};

/**
 * Formats a template with a small `sprintf` subset.
 *
 * `%%` writes `%`. `%s` uses `String`. `%d` and `%i` write an integer
 * truncated toward zero. `%f` writes `Number`. `%j` writes JSON, or the
 * word `undefined` when that cannot be encoded. `%1$s` selects the first
 * argument. Numbered specifiers do not move the cursor used by unnumbered
 * ones. A template with a stray `%`, an unknown specifier, or a specifier
 * without its argument gives `undefined`. Nothing throws and the `values`
 * array is not mutated.
 *
 * @example
 * formatSprintf({ template: "Hi %s", values: ["Ada"] }) // "Hi Ada"
 * formatSprintf({ template: "%d %f %%", values: [1.9, 1.5] }) // "1 1.5 %"
 * formatSprintf({ template: "%1$s %1$s", values: ["A"] }) // "A A"
 * formatSprintf({ template: "%j", values: [{ a: 1 }] }) // '{"a":1}'
 * formatSprintf({ template: "%s", values: [] }) // undefined
 * @see {@link interpolate} Fills `{name}` placeholders from an object.
 */
export function formatSprintf(
    input: FormatSprintfArgumentsType,
): string | undefined {
    return formatTemplate({
        template: input.template,
        values: input.values,
    });
}

/** The formatted text, or `undefined` for an invalid template. */
function formatTemplate({
    template,
    values,
}: {
    template: string;
    values: readonly unknown[];
}): string | undefined {
    let result = "";
    let index = 0;
    let nextArgument = 0;
    while (index < template.length) {
        if (template.charAt(index) !== "%") {
            result += template.charAt(index);
            index += 1;
            continue;
        }

        const parsed = readSpecifier({ template, start: index });
        if (parsed === undefined) return undefined;

        if (parsed.kind === "percent") {
            result += "%";
            index = parsed.end;
            continue;
        }

        const argumentIndex = parsed.argumentIndex ?? nextArgument;
        if (parsed.argumentIndex === undefined) {
            nextArgument += 1;
        }

        if (argumentIndex >= values.length) return undefined;

        result += formatArgument({
            specifier: parsed.specifier as string,
            argument: values[argumentIndex],
        });
        index = parsed.end;
    }

    return result;
}

/** The specifier, or `undefined` when the text is not in the subset. */
function readSpecifier({
    template,
    start,
}: {
    template: string;
    start: number;
}): ParsedSpecifierType | undefined {
    let index = start + 1;
    if (template.charAt(index) === "%") {
        return { kind: "percent", end: index + 1 };
    }

    let argumentIndex: number | undefined;
    if (isDigit(template.charAt(index))) {
        const numberStart = index;
        while (isDigit(template.charAt(index))) {
            index += 1;
        }

        if (template.charAt(index) !== "$") return undefined;

        const number = Number(template.slice(numberStart, index));
        if (!Number.isSafeInteger(number) || number < 1) return undefined;

        argumentIndex = number - 1;
        index += 1;
    }

    const specifier = template.charAt(index);
    if (!valueSpecifiers.has(specifier)) return undefined;

    return {
        kind: "value",
        specifier,
        ...(argumentIndex === undefined ? {} : { argumentIndex }),
        end: index + 1,
    };
}

/** The text for one specifier. */
function formatArgument({
    specifier,
    argument,
}: {
    specifier: string;
    argument: unknown;
}): string {
    if (specifier === "s") return safeString(argument);
    if (specifier === "d" || specifier === "i") {
        return String(Math.trunc(safeNumber(argument)));
    }

    if (specifier === "f") return String(safeNumber(argument));

    return safeJson(argument);
}

/** Whether `character` is ASCII `0` through `9`. */
function isDigit(character: string): boolean {
    return character >= "0" && character <= "9";
}
