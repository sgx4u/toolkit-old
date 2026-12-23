import type { MoneyType } from "../types/money.type.js";
import type { ApplyDiscountArgumentsType } from "./apply-discount.type.js";
import { getDiscountAmount } from "../utils/discount.util.js";
import { assertMoney } from "../utils/money.util.js";

/**
 * Takes a percentage or a fixed amount off a price.
 *
 * The result is the price after the discount, never below zero. A percentage is
 * rounded once, as the amount taken off.
 *
 * @throws {@link RangeError} When the price is not money or is negative, the
 * percentage is not from 0 to 100, or the fixed amount is negative or in
 * another currency.
 * @example
 * applyDiscount({ money: { amount: 1999, currency: "USD" }, discount: { percent: 15 } }) // { amount: 1699, currency: "USD" }
 * applyDiscount({ money: { amount: 500, currency: "USD" }, discount: { amount: { amount: 900, currency: "USD" } } }) // { amount: 0, currency: "USD" }
 * @see {@link applyDiscounts} Several in order.
 */
export function applyDiscount({
    money,
    discount,
    mode = "halfExpand",
}: ApplyDiscountArgumentsType): MoneyType {
    assertMoney(money, "applyDiscount", "money");
    const taken = getDiscountAmount({
        price: money.amount,
        currency: money.currency,
        discount,
        mode,
        functionName: "applyDiscount",
    });

    return { amount: money.amount - taken, currency: money.currency };
}
