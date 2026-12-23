import type { MoneyType } from "../types/money.type.js";
import { assertCurrencyCode, toMoney } from "../utils/money.util.js";

/**
 * Creates a money value from minor units and a currency code.
 *
 * The code is written in capital letters. Any three letters are taken; whether
 * a currency of that code exists is not checked.
 *
 * @throws {@link RangeError} When `amount` is not a safe integer or `currency`
 * is not three letters.
 * @example
 * createMoney({ amount: 1234, currency: "usd" }) // { amount: 1234, currency: "USD" }
 * @see {@link fromMajorUnits} Reads an amount such as `"12.34"`.
 * @see {@link isMoney}
 */
export function createMoney({ amount, currency }: MoneyType): MoneyType {
    assertCurrencyCode(currency, "createMoney", "currency");

    return toMoney(amount, currency.toUpperCase(), "createMoney");
}
