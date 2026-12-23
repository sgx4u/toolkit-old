import { readTextArguments } from "../utils/arguments.util.js";
import { toCount } from "../utils/count.util.js";
import { stripDiacritics } from "../utils/diacritics.util.js";
import { splitSlugRuns } from "../utils/slug.util.js";
import { limitMarkRuns, normalizeText } from "../utils/normalize.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import type { SlugifyArgumentsType } from "./slugify.type.js";

/**
 * Builds a slug from letters and digits.
 *
 * The call takes the text itself or one arguments object. Diacritics of
 * Latin letters are removed first. When `lowerCase` is true, the
 * locale-independent lowercase form is used. An apostrophe between two
 * letters is dropped, so `don't` gives `dont`, and so is a soft hyphen. Each run of characters that
 * are not Unicode letters or decimal digits becomes one `separator`.
 * Separators at either end are omitted. Hindi and CJK letters stay; they
 * are not rewritten to ASCII. An empty string stays empty. Nothing throws
 * and no input is mutated.
 *
 * @example
 * slugify("Café au lait") // "cafe-au-lait"
 * slugify("Hello, World!") // "hello-world"
 * slugify("Don't stop") // "dont-stop"
 * slugify({ text: "Hello World", separator: "_" }) // "hello_world"
 * @see {@link slugifyTransliterated} Builds a slug after mapping other scripts to Latin.
 * @see {@link removeDiacritics} Strips the Latin marks this function removes first.
 * @see {@link toFilename} Turns text into one safe file name.
 */
export function slugify(input: string | SlugifyArgumentsType): string {
    const {
        text,
        separator = "-",
        lowerCase = true,
        maximumLength,
    } = readTextArguments<SlugifyArgumentsType>(input);
    const composed = normalizeText(limitMarkRuns(text), "NFC");
    const stripped = stripDiacritics(composed);
    const cased = lowerCase ? stripped.toLowerCase() : stripped;
    const runs = splitSlugRuns(cased);
    if (maximumLength === undefined) {
        return runs.join(separator);
    }

    return joinWithinLength(runs, separator, toCount(maximumLength));
}

/**
 * Joins `runs` and keeps at most `maximumLength` graphemes.
 *
 * A cut that falls inside a separator, or right after one, goes back to
 * the end of the run before it.
 */
function joinWithinLength(
    runs: readonly string[],
    separator: string,
    maximumLength: number,
): string {
    const slug = sliceGraphemes(runs.join(separator), maximumLength);
    let runEnd = 0;
    for (const run of runs) {
        runEnd += run.length;
        if (slug.length <= runEnd) break;
        if (slug.length <= runEnd + separator.length) {
            return slug.slice(0, runEnd);
        }

        runEnd += separator.length;
    }

    return slug;
}

/** The leading slice of at most `maximumLength` graphemes. */
function sliceGraphemes(text: string, maximumLength: number): string {
    const graphemes = splitIntoUnits(text, "grapheme");
    if (graphemes.length <= maximumLength) return text;

    return graphemes.slice(0, maximumLength).join("");
}
