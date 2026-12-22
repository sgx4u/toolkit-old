/**
 * Reports whether text is a well-formed BCP 47 language tag.
 *
 * The check is `Intl.getCanonicalLocales`: a tag the runtime can
 * canonicalize gives `true`. The tag does not have to be registered, so
 * `xx-YY` gives `true`. An underscore, as in `en_US`, a truncated tag
 * and empty text give `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isLanguageTag("en-US") // true
 * isLanguageTag("zh-Hans-CN") // true
 * isLanguageTag("xx-YY") // true
 * isLanguageTag("en_US") // false
 * @see {@link isCountryCode} Checks an ISO 3166-1 country code.
 */
export function isLanguageTag(text: string): boolean {
    try {
        Intl.getCanonicalLocales(text);
        return true;
    } catch {
        return false;
    }
}
