import type { FormatMoneyRangeArgumentsType } from "./format-money-range.type.js";
import { createMoneyFormatter } from "../utils/format.util.js";
import { assertCurrencyOf, assertMoney } from "../utils/money.util.js";
import { toMajorUnits } from "../to-major-units/to-major-units.js";

/**
 * Writes a range of two amounts for a locale, such as a price range.
 *
 * Two equal ends are written as one amount.
 *
 * @throws {@link RangeError} When an end is not money, the currencies differ,
 * `from` is above `to`, or the locale is not a language tag.
 * @example
 * formatMoneyRange({ from: { amount: 500, currency: "USD" }, to: { amount: 1000, currency: "USD" } }) // "$5.00 – $10.00"
 * @see {@link formatMoney}
 */
export function formatMoneyRange({
    from,
    to,
    locale = "en",
    currencyDisplay = "symbol",
}: FormatMoneyRangeArgumentsType): string {
    assertMoney(from, "formatMoneyRange", "from");
    assertCurrencyOf(to, from.currency, "formatMoneyRange", "to");
    if (from.amount > to.amount) {
        throw new RangeError(
            `formatMoneyRange: to.amount must be at least from.amount, received ${to.amount}`,
        );
    }

    // `Intl` reads decimal strings exactly; its types say number and, before
    // ES2023, do not know `formatRange`.
    const formatter = createMoneyFormatter({
        currency: from.currency,
        locale,
        currencyDisplay,
        functionName: "formatMoneyRange",
    }) as Intl.NumberFormat & {
        formatRange(start: string, end: string): string;
    };
    const start = toMajorUnits(from);
    if (from.amount === to.amount) {
        return formatter.format(start as unknown as number);
    }

    return formatter.formatRange(start, toMajorUnits(to));
}
