import type { LocaleType } from "../types/locale.type.js";

/**
 * Reads a `locale` argument. A tag `Intl` refuses, such as `"en_US"`, an
 * empty list and an omitted locale all give `undefined`, which means the
 * locale-independent rules.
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

/**
 * Lower-cases text with the rules of `locale`, or with the
 * locale-independent rules when there is none.
 */
export function toLowerCaseIn(
    text: string,
    locale: string[] | undefined,
): string {
    return locale === undefined
        ? text.toLowerCase()
        : text.toLocaleLowerCase(locale);
}

/**
 * Upper-cases text with the rules of `locale`, or with the
 * locale-independent rules when there is none.
 */
export function toUpperCaseIn(
    text: string,
    locale: string[] | undefined,
): string {
    return locale === undefined
        ? text.toUpperCase()
        : text.toLocaleUpperCase(locale);
}
