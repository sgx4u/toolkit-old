import type { GetUniqueNameArgumentsType } from "./get-unique-name.type.js";

const defaultSuffix = " ({n})";

/** A longer number belongs to the name: counting on from it would lose digits. */
const largestReadNumber = 1e12;

/**
 * Returns `name`, or the same stem with the next free number.
 *
 * When `name` is free it is returned unchanged. When it is taken, the
 * function tries the stem with ` (2)`, ` (3)` and so on. A name that already
 * ends with that suffix is counted on, so `"Report (2)"` becomes
 * `"Report (3)"` and not `"Report (2) (2)"`. `keepExtension` puts the suffix
 * before the last extension. `suffix` sets the shape, such as `"-{n}"` for a
 * slug; a final number of the slug then counts as the suffix, so
 * `"trip-2026"` becomes `"trip-2027"`. Nothing throws and no input is mutated.
 *
 * @example
 * getUniqueName({ name: "Report", taken: ["Report"] }) // "Report (2)"
 * getUniqueName({ name: "Report (2)", taken: ["Report (2)"] }) // "Report (3)"
 * getUniqueName({ name: "photo.png", taken: ["photo.png"], keepExtension: true })
 * // "photo (2).png"
 * @see {@link toFilename} Turns text into one safe file name.
 * @see {@link slugify} Builds a slug from letters and digits.
 */
export function getUniqueName({
    name,
    taken,
    keepExtension = false,
    suffix = defaultSuffix,
    ignoreCase = false,
}: GetUniqueNameArgumentsType): string {
    const used = new Set(
        taken.map((entry) => (ignoreCase ? entry.toLowerCase() : entry)),
    );
    if (!used.has(ignoreCase ? name.toLowerCase() : name)) return name;

    const shape = suffix.includes("{n}") ? suffix : defaultSuffix;
    const parsed = splitNumberedName(name, shape, keepExtension);
    let number = parsed.number === undefined ? 2 : parsed.number + 1;
    // Every number gives another name, so a free one comes within `taken`.
    for (;;) {
        const candidate = joinNumberedName({
            stem: parsed.stem,
            extension: parsed.extension,
            shape,
            number,
        });
        const key = ignoreCase ? candidate.toLowerCase() : candidate;
        if (!used.has(key)) return candidate;
        number += 1;
    }
}

/** Stem, optional number and extension of `name`. */
function splitNumberedName(
    name: string,
    shape: string,
    keepExtension: boolean,
): { stem: string; extension: string; number: number | undefined } {
    const extension = keepExtension ? readExtension(name) : "";
    const body =
        extension.length === 0
            ? name
            : name.slice(0, name.length - extension.length);
    const parsed = readSuffixNumber(body, shape);

    return {
        stem: parsed.stem,
        extension,
        number: parsed.number,
    };
}

/** The last extension, including the dot, or `""`. */
function readExtension(name: string): string {
    const dot = name.lastIndexOf(".");
    if (dot <= 0 || dot === name.length - 1) return "";

    return name.slice(dot);
}

/** Reads a trailing numbered suffix that matches `shape`. */
function readSuffixNumber(
    body: string,
    shape: string,
): { stem: string; number: number | undefined } {
    const marker = "{n}";
    const markerIndex = shape.indexOf(marker);
    const prefix = shape.slice(0, markerIndex);
    const after = shape.slice(markerIndex + marker.length);
    if (!body.endsWith(after) || body.length < prefix.length + after.length) {
        return { stem: body, number: undefined };
    }

    const withoutAfter =
        after.length === 0 ? body : body.slice(0, body.length - after.length);
    let digitStart = withoutAfter.length;
    while (
        digitStart > 0 &&
        isAsciiDigit(withoutAfter.charAt(digitStart - 1))
    ) {
        digitStart -= 1;
    }
    if (digitStart === withoutAfter.length) {
        return { stem: body, number: undefined };
    }
    if (!withoutAfter.slice(0, digitStart).endsWith(prefix)) {
        return { stem: body, number: undefined };
    }

    const stem = withoutAfter.slice(0, digitStart - prefix.length);
    const number = Number(withoutAfter.slice(digitStart));
    if (number < 1 || number > largestReadNumber) {
        return { stem: body, number: undefined };
    }

    return { stem, number };
}

/** Builds `stem` plus the numbered suffix plus `extension`. */
function joinNumberedName({
    stem,
    extension,
    shape,
    number,
}: {
    stem: string;
    extension: string;
    shape: string;
    number: number;
}): string {
    return `${stem}${shape.replace("{n}", String(number))}${extension}`;
}

/** Whether `character` is `0` through `9`. */
function isAsciiDigit(character: string): boolean {
    return character >= "0" && character <= "9";
}
