import { englishCompactSuffixes } from "../constants/compact-suffixes.constant.js";

/** The suffixes of one locale, as written and in lower case. */
type SuffixesType = {
    exact: Map<string, number>;
    anyCase: Map<string, number>;
};

/** The suffixes of each locale read so far. */
const localeSuffixes = new Map<string, SuffixesType>();

/** The most locales whose suffixes are kept. */
const maximumCachedLocales = 100;

/**
 * What `suffix` multiplies by in `locale`: what `Intl` compact notation writes
 * there, or else an English suffix. Letter case matters only where the locale
 * writes two suffixes that differ by it alone. Any other text gives `undefined`.
 */
export function readCompactMultiplier(
    suffix: string,
    locale: string,
): number | undefined {
    // No suffix is this long, and a long text is not worth looking up.
    if (suffix.length > 30) return undefined;

    const written = normalizeSuffix(suffix);
    const wanted = written.toLowerCase();
    const suffixes = readLocaleSuffixes(locale);

    return (
        suffixes?.exact.get(written) ??
        suffixes?.anyCase.get(wanted) ??
        englishCompactSuffixes.get(wanted)
    );
}

/** `suffix` in the one form that two ways of writing it share. */
function normalizeSuffix(suffix: string): string {
    const spaced = suffix.trim().replace(/\s+/g, " ");

    return spaced.endsWith(".") ? spaced.slice(0, -1) : spaced;
}

/** The suffixes of `Intl` compact notation in `locale`, read once. */
function readLocaleSuffixes(locale: string): SuffixesType | undefined {
    const cached = localeSuffixes.get(locale);
    if (cached !== undefined) return cached;

    const suffixes: SuffixesType = { exact: new Map(), anyCase: new Map() };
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
    suffixes: SuffixesType,
    formatter: Intl.NumberFormat,
): void {
    for (let exponent = 3; exponent <= 14; exponent += 1) {
        // These take the different plural forms of a word.
        for (const lead of [1, 1.5, 2, 5]) {
            const parts = formatter.formatToParts(lead * 10 ** exponent);
            const suffix = normalizeSuffix(joinParts(parts, "compact"));
            const shownDigits = [...joinParts(parts, "integer")].length;
            // A word alone, such as `mille`, shows no number to divide by.
            if (shownDigits === 0 || suffix === "") continue;
            const multiplier = 10 ** (exponent - shownDigits + 1);
            addFirst(suffixes.exact, suffix, multiplier);
            addFirst(suffixes.anyCase, suffix.toLowerCase(), multiplier);
        }
    }
}

/** Sets `key` unless it is already there. */
function addFirst(map: Map<string, number>, key: string, value: number): void {
    if (!map.has(key)) map.set(key, value);
}

/** The text of every part of one kind. */
function joinParts(parts: Intl.NumberFormatPart[], type: string): string {
    return parts
        .filter((part) => part.type === type)
        .map((part) => part.value)
        .join("");
}
