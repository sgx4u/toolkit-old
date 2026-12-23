import type { CurrencyDisplayType } from "../types/currency-display.type.js";
import { getCurrencyExponent } from "../get-currency-exponent/get-currency-exponent.js";

export type MoneyFormatterArgumentsType = {
    currency: string;
    locale: string;
    currencyDisplay: CurrencyDisplayType;
    functionName: string;
    /** Whether to write large amounts short, with at most one decimal. */
    isCompact?: boolean;
};

/**
 * An `Intl` formatter that writes the ISO 4217 minor digits of the currency,
 * or a `RangeError` for a locale `Intl` cannot read.
 */
export function createMoneyFormatter({
    currency,
    locale,
    currencyDisplay,
    functionName,
    isCompact = false,
}: MoneyFormatterArgumentsType): Intl.NumberFormat {
    const digits = getCurrencyExponent(currency);
    try {
        return new Intl.NumberFormat(locale, {
            style: "currency",
            currency,
            currencyDisplay,
            notation: isCompact ? "compact" : "standard",
            minimumFractionDigits: isCompact ? 0 : digits,
            maximumFractionDigits: isCompact ? 1 : digits,
        });
    } catch {
        throw new RangeError(
            `${functionName}: locale must be a language tag such as en-US, received ${locale}`,
        );
    }
}
