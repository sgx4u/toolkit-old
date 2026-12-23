import { iso3166Alpha2, iso3166Alpha3 } from "../data/iso-3166-1.data.js";
import { toAsciiUpperCase } from "../utils/ascii-case.util.js";
import { readTextArguments } from "../utils/arguments.util.js";
import type {
    CountryCodeFormatType,
    IsCountryCodeArgumentsType,
} from "./is-country-code.type.js";

let alpha2: Set<string> | undefined;
let alpha3: Set<string> | undefined;

/**
 * Reports whether text is an ISO 3166-1 country code.
 *
 * The call takes the text itself or one arguments object. `format`
 * defaults to `"either"`, which accepts alpha-2 and alpha-3. Matching
 * ignores ASCII case. The table holds the assigned codes only: a
 * withdrawn code such as `SU`, `EU`, and empty text give `false`. Kosovo's
 * user-assigned `XK` and `XKX` give `false` unless `isKosovoAllowed` is `true`. A `format` outside the type gives `false`. The
 * table is shipped with the package, so the answer does not depend on
 * the runtime's `Intl` data. Nothing throws and no input is mutated.
 *
 * @example
 * isCountryCode("US") // true
 * isCountryCode("usa") // true
 * isCountryCode({ text: "US", format: "alpha-3" }) // false
 * isCountryCode("XK") // false
 * isCountryCode({ text: "XK", isKosovoAllowed: true }) // true
 * @see {@link isCurrencyCode} Checks an ISO 4217 currency code.
 * @see {@link isLanguageTag} Checks a well-formed BCP 47 language tag.
 */
export function isCountryCode(
    input: string | IsCountryCodeArgumentsType,
): boolean {
    const {
        text,
        format = "either",
        isKosovoAllowed = false,
    } = readTextArguments<IsCountryCodeArgumentsType>(input);
    const code = toAsciiUpperCase(text);
    if (isKosovoAllowed && isKosovoCode(code, format)) return true;
    if (format === "alpha-2") return readAlpha2().has(code);
    if (format === "alpha-3") return readAlpha3().has(code);
    if (format === "either") {
        return readAlpha2().has(code) || readAlpha3().has(code);
    }

    return false;
}

/** Whether `code` is Kosovo's code in the form `format` asks for. */
function isKosovoCode(code: string, format: CountryCodeFormatType): boolean {
    if (code === "XK") return format === "alpha-2" || format === "either";

    return code === "XKX" && (format === "alpha-3" || format === "either");
}

/** The alpha-2 set, built on the first call. */
function readAlpha2(): Set<string> {
    alpha2 ??= chunkSet(iso3166Alpha2, 2);

    return alpha2;
}

/** The alpha-3 set, built on the first call. */
function readAlpha3(): Set<string> {
    alpha3 ??= chunkSet(iso3166Alpha3, 3);

    return alpha3;
}

/** Splits `text` into codes of `width` characters. */
function chunkSet(text: string, width: number): Set<string> {
    const codes = new Set<string>();
    for (let index = 0; index < text.length; index += width) {
        codes.add(text.slice(index, index + width));
    }

    return codes;
}
