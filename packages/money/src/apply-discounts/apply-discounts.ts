import type {
    ApplyDiscountsArgumentsType,
    DiscountsResultType,
} from "./apply-discounts.type.js";
import { getDiscountAmount } from "../utils/discount.util.js";
import { assertMoney } from "../utils/money.util.js";

/**
 * Applies several discounts to a price, in order, and reports what each took
 * off.
 *
 * A percentage counts on the price left by the discounts before it. The price
 * never goes below zero, and the amounts taken off add up to the difference.
 *
 * @throws {@link RangeError} When the price is not money or is negative, a
 * percentage is not from 0 to 100, or a fixed amount is negative or in another
 * currency.
 * @example
 * applyDiscounts({ money: { amount: 10000, currency: "USD" }, discounts: [{ percent: 10 }, { amount: { amount: 500, currency: "USD" } }] }).total // { amount: 8500, currency: "USD" }
 * @see {@link applyDiscount}
 */
export function applyDiscounts({
    money,
    discounts,
    mode = "halfExpand",
}: ApplyDiscountsArgumentsType): DiscountsResultType {
    assertMoney(money, "applyDiscounts", "money");
    const { currency } = money;
    let price = money.amount;
    const taken = discounts.map((discount) => {
        const amount = getDiscountAmount({
            price,
            currency,
            discount,
            mode,
            functionName: "applyDiscounts",
        });
        price -= amount;

        return { amount, currency };
    });

    return {
        total: { amount: price, currency },
        discount: { amount: money.amount - price, currency },
        discounts: taken,
    };
}
