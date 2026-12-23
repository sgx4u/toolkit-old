import type { FormatMoneyArgumentsType } from "./format-money.type.js";
import { assertMoney } from "../utils/money.util.js";
import { createMoneyFormatter } from "../utils/format.util.js";
import { toMajorUnits } from "../to-major-units/to-major-units.js";

/**
 * Writes a money value for a locale.
 *
 * It shows the ISO 4217 minor digits of the currency, also where `Intl` hides
 * them by default, and the exact amount, however large.
 *
 * @throws {@link RangeError} When `money` is not money or the locale is not a
 * language tag.
 * @example
 * formatMoney({ money: { amount: 123450, currency: "USD" } }) // "$1,234.50"
 * formatMoney({ money: { amount: 123450, currency: "EUR" }, locale: "de-DE" }) // "1.234,50\u00a0€"
 * formatMoney({ money: { amount: 500, currency: "USD" }, currencyDisplay: "name" }) // "5.00 US dollars"
 * @see {@link formatMoneyCompact}
 * @see {@link parseMoney} Reads such text back; not with the currency name.
 */
export function formatMoney({
    money,
    locale = "en",
    currencyDisplay = "symbol",
}: FormatMoneyArgumentsType): string {
    assertMoney(money, "formatMoney", "money");
    // `Intl` reads the digits of a decimal string exactly; its types say number.
    const decimal = toMajorUnits(money) as unknown as number;

    return createMoneyFormatter({
        currency: money.currency,
        locale,
        currencyDisplay,
        functionName: "formatMoney",
    }).format(decimal);
}
