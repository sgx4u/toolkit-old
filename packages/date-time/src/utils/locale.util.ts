/**
 * A locale a caller passed.
 *
 * An omitted locale is usable and means the runtime default. When `locale`
 * is present, `undefined` means it is not usable; test `locale === undefined`
 * first to tell those apart.
 *
 * @returns The locale, `undefined` when omitted, or `undefined` when it is not usable.
 */
export function readLocale({
    locale,
}: {
    locale: string | readonly string[] | undefined;
}): string | readonly string[] | undefined {
    if (locale === undefined) return undefined;
    if (typeof locale === "string") {
        return isLocaleTag(locale) ? locale : undefined;
    }

    if (locale.length === 0) return undefined;

    for (const tag of locale) {
        if (!isLocaleTag(tag)) return undefined;
    }

    return locale;
}

/** Whether `tag` is a BCP 47 language tag `Intl` accepts. */
function isLocaleTag(tag: string): boolean {
    if (tag === "") return false;

    try {
        Intl.getCanonicalLocales(tag);
        return true;
    } catch {
        return false;
    }
}

/**
 * The numeric date a locale writes, as `Intl` parts, in the Gregorian calendar.
 *
 * The reference day is 26 November 2000, so the parts of the day, month,
 * and year are all different numbers.
 *
 * @returns The parts and the numbering system the locale writes digits in, or `undefined` when the locale is not usable.
 */
export function readNumericDateFormat(
    locale: string | readonly string[] | undefined,
): { parts: Intl.DateTimeFormatPart[]; numberingSystem: string } | undefined {
    if (locale !== undefined && readLocale({ locale }) === undefined) {
        return undefined;
    }

    try {
        const formatter = new Intl.DateTimeFormat(locale, {
            timeZone: "UTC",
            calendar: "gregory",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        });

        return {
            parts: formatter.formatToParts(Date.UTC(2000, 10, 26)),
            numberingSystem: formatter.resolvedOptions().numberingSystem,
        };
    } catch {
        return undefined;
    }
}
