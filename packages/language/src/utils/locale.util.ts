import type { LocaleType } from "@sgx4u/string-toolkit";

/**
 * Reads a `locale` argument. A tag `Intl` refuses, such as `"en_US"`, an
 * empty list and an omitted locale all give `undefined`, which each caller
 * reads as English.
 *
 * @example
 * readLocale("tr") // ["tr"]
 * readLocale("en_US") // undefined
 */
export function readLocale(
    locale: LocaleType | undefined,
): string[] | undefined {
    if (locale === undefined) return undefined;

    try {
        const tags = Intl.getCanonicalLocales(locale as string | string[]);

        return tags.length > 0 ? tags : undefined;
    } catch {
        return undefined;
    }
}
