import type { FormatMoneyArgumentsType } from "../format-money/format-money.type.js";
import { assertMoney } from "../utils/money.util.js";
import { createMoneyFormatter } from "../utils/format.util.js";
import { formatMoney } from "../format-money/format-money.js";
import { toMajorUnits } from "../to-major-units/to-major-units.js";

/**
 * Writes a money value in a short form, such as `$1.2K`.
 *
 * A shortened amount has at most one decimal. An amount the locale does not
 * shorten, such as a small one, or thousands in German, is written in full, as
 * {@link formatMoney} writes it.
 *
 * @throws {@link RangeError} When `money` is not money or the locale is not a
 * language tag.
 * @example
 * formatMoneyCompact({ money: { amount: 123456, currency: "USD" } }) // "$1.2K"
 * formatMoneyCompact({ money: { amount: 525, currency: "USD" } }) // "$5.25"
 * @see {@link formatMoney}
 */
export function formatMoneyCompact({
    money,
    locale = "en",
    currencyDisplay = "symbol",
}: FormatMoneyArgumentsType): string {
    assertMoney(money, "formatMoneyCompact", "money");
    const decimal = toMajorUnits(money) as unknown as number;
    const parts = createMoneyFormatter({
        currency: money.currency,
        locale,
        currencyDisplay,
        functionName: "formatMoneyCompact",
        isCompact: true,
    }).formatToParts(decimal);

    return parts.some((part) => part.type === "compact")
        ? parts.map((part) => part.value).join("")
        : formatMoney({ money, locale, currencyDisplay });
}
