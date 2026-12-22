import { englishCompactSuffixes } from "../constants/compact-suffixes.constant.js";

/** The suffixes of each locale read so far. */
const localeSuffixes = new Map<string, Map<string, number>>();

/** The most locales whose suffixes are kept. */
const maximumCachedLocales = 100;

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
        readLocaleSuffixes(locale)?.get(wanted) ??
        englishCompactSuffixes.get(wanted)
    );
}

/** `suffix` in the one form that two ways of writing it share. */
function normalizeSuffix(suffix: string): string {
    const spaced = suffix.trim().replace(/\s+/g, " ").toLowerCase();

    return spaced.endsWith(".") ? spaced.slice(0, -1) : spaced;
}

/** The suffixes of `Intl` compact notation in `locale`, read once. */
function readLocaleSuffixes(locale: string): Map<string, number> | undefined {
    const cached = localeSuffixes.get(locale);
    if (cached !== undefined) return cached;

    const suffixes = new Map<string, number>();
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
        addSuffixes(suffixes, formatter);
    }
    // Bounded, so locale tags from outside cannot fill the memory.
    if (localeSuffixes.size >= maximumCachedLocales) localeSuffixes.clear();
    localeSuffixes.set(locale, suffixes);

    return suffixes;
}

/** Adds what `formatter` writes after large numbers, keeping the first use. */
function addSuffixes(
    suffixes: Map<string, number>,
    formatter: Intl.NumberFormat,
): void {
    for (let exponent = 3; exponent <= 14; exponent += 1) {
        // These take the different plural forms of a word.
        for (const lead of [1, 1.5, 2, 5]) {
            const parts = formatter.formatToParts(lead * 10 ** exponent);
            const suffix = normalizeSuffix(joinParts(parts, "compact"));
            const shownDigits = [...joinParts(parts, "integer")].length;
            // A word alone, such as `mille`, shows no number to divide by.
            if (shownDigits === 0 || suffix === "" || suffixes.has(suffix)) {
                continue;
            }
            suffixes.set(suffix, 10 ** (exponent - shownDigits + 1));
        }
    }
}

/** The text of every part of one kind. */
function joinParts(parts: Intl.NumberFormatPart[], type: string): string {
    return parts
        .filter((part) => part.type === type)
        .map((part) => part.value)
        .join("");
}
