import { englishCompactSuffixes } from "../constants/compact-suffixes.constant.js";

/**
 * What `suffix` multiplies by in `locale`: what `Intl` compact notation writes
 * there, or else an English suffix. Any other text gives `undefined`.
 */
export function readCompactMultiplier(
    suffix: string,
    locale: string,
): number | undefined {
    // No suffix is this long, and a long text is not worth looking up.
    if (suffix.length > 30) return undefined;

    const wanted = normalizeSuffix(suffix);

    return (
        readLocaleMultiplier(wanted, locale) ??
        englishCompactSuffixes.get(wanted)
    );
}

/** `suffix` in the one form that two ways of writing it share. */
function normalizeSuffix(suffix: string): string {
    const spaced = suffix.trim().replace(/\s+/g, " ").toLowerCase();

    return spaced.endsWith(".") ? spaced.slice(0, -1) : spaced;
}

/** What `Intl` compact notation of `locale` means by `wanted`. */
function readLocaleMultiplier(
    wanted: string,
    locale: string,
): number | undefined {
    for (const compactDisplay of ["short", "long"] as const) {
        let formatter: Intl.NumberFormat;
        try {
            formatter = new Intl.NumberFormat(locale, {
                notation: "compact",
                compactDisplay,
            });
        } catch {
            return undefined;
        }
        for (let exponent = 3; exponent <= 14; exponent += 1) {
            // These take the different plural forms of a word.
            for (const lead of [1, 1.5, 2, 5]) {
                const parts = formatter.formatToParts(lead * 10 ** exponent);
                const shownDigits = [...joinParts(parts, "integer")].length;
                // A word alone, such as `mille`, shows no number to divide by.
                if (
                    shownDigits === 0 ||
                    normalizeSuffix(joinParts(parts, "compact")) !== wanted
                ) {
                    continue;
                }

                return 10 ** (exponent - shownDigits + 1);
            }
        }
    }

    return undefined;
}

/** The text of every part of one kind. */
function joinParts(parts: Intl.NumberFormatPart[], type: string): string {
    return parts
        .filter((part) => part.type === type)
        .map((part) => part.value)
        .join("");
}
