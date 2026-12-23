import type { RoundingModeType } from "@sgx4u/number-toolkit";
import type {
    LineItemType,
    LineItemsTotalType,
    SumLineItemsArgumentsType,
} from "./sum-line-items.type.js";
import { divideRounded, requireRatio } from "../utils/decimal.util.js";
import { getDiscountAmount } from "../utils/discount.util.js";
import { assertCurrencyOf, toMoney } from "../utils/money.util.js";

/** The line amounts of one tax rate, in minor units. */
type RateGroupType = { rate: number; price: bigint };

/**
 * Totals the priced lines of an invoice or a cart, with the tax of each rate.
 *
 * A line is its unit price times its quantity, rounded, less its own discount.
 * The tax of a rate is worked out once on the sum of the lines with that rate
 * and then rounded, not line by line. Lines with no rate count as rate 0. When
 * the prices include tax, the tax is taken out of them and the total is the
 * price; otherwise it is added. `subtotal - discount` is `net` when the prices
 * lack tax and `total` when they include it, and `net + tax` is always `total`.
 *
 * @returns The sums, and one entry in `taxes` for each rate in the order the
 * rates first appear.
 * @throws {@link RangeError} When the lines mix currencies, a quantity or a
 * rate is negative, a discount is not valid, a discounted line is negative,
 * there are no lines and no `currency`, or a sum is outside the safe integer
 * range.
 * @example
 * sumLineItems({ lines: [{ unitPrice: { amount: 1000, currency: "EUR" }, quantity: 2, taxRate: 19 }, { unitPrice: { amount: 500, currency: "EUR" }, quantity: 1, taxRate: 7 }] }).total // { amount: 2915, currency: "EUR" }
 * @see {@link addTax}
 */
export function sumLineItems({
    lines,
    currency = lines[0]?.unitPrice.currency,
    isTaxIncluded = false,
    mode = "halfExpand",
}: SumLineItemsArgumentsType): LineItemsTotalType {
    if (currency === undefined || !/^[A-Z]{3}$/.test(currency)) {
        throw new RangeError(
            `sumLineItems: currency must be three capital letters, given when there are no lines, received ${currency}`,
        );
    }

    let subtotal = 0n;
    let discount = 0n;
    const groups = new Map<number, RateGroupType>();
    for (const line of lines) {
        const amounts = readLine(line, currency, mode);
        subtotal += amounts.price;
        discount += amounts.discount;
        const rate = line.taxRate ?? 0;
        const group = groups.get(rate) ?? { rate, price: 0n };
        group.price += amounts.price - amounts.discount;
        groups.set(rate, group);
    }

    let tax = 0n;
    const taxes = Array.from(groups.values(), ({ rate, price }) => {
        const percent = requireRatio(rate, "sumLineItems", "taxRate");
        const whole = percent.denominator * 100n;
        const amount = divideRounded(
            price * percent.numerator,
            isTaxIncluded ? whole + percent.numerator : whole,
            mode,
        );
        tax += amount;
        const net = isTaxIncluded ? price - amount : price;

        return {
            rate,
            net: toMoney(net, currency, "sumLineItems"),
            tax: toMoney(amount, currency, "sumLineItems"),
        };
    });
    const taxed = subtotal - discount;
    const net = isTaxIncluded ? taxed - tax : taxed;

    return {
        subtotal: toMoney(subtotal, currency, "sumLineItems"),
        discount: toMoney(discount, currency, "sumLineItems"),
        net: toMoney(net, currency, "sumLineItems"),
        tax: toMoney(tax, currency, "sumLineItems"),
        total: toMoney(net + tax, currency, "sumLineItems"),
        taxes,
    };
}

/** The price of a line and what its discount takes off. */
function readLine(
    { unitPrice, quantity, discount }: LineItemType,
    currency: string,
    mode: RoundingModeType,
): { price: bigint; discount: bigint } {
    assertCurrencyOf(unitPrice, currency, "sumLineItems", "unitPrice");
    const count = requireRatio(quantity, "sumLineItems", "quantity");
    const price = divideRounded(
        BigInt(unitPrice.amount) * count.numerator,
        count.denominator,
        mode,
    );
    if (discount === undefined) return { price, discount: 0n };

    const taken = getDiscountAmount({
        price: toMoney(price, currency, "sumLineItems").amount,
        currency,
        discount,
        mode,
        functionName: "sumLineItems",
    });

    return { price, discount: BigInt(taken) };
}
