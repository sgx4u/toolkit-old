import type { MoneyType } from "../types/money.type.js";
import { multiplyPrecise } from "@sgx4u/number-toolkit";
import type { CalculateCompoundInterestArgumentsType } from "./calculate-compound-interest.type.js";
import { assertRate, roundMoney } from "../utils/finance.util.js";
import { assertCurrencyOf, assertMoney } from "../utils/money.util.js";

/** The most periods: 1000 years of days fit. */
const maximumPeriods = 1_000_000;

/**
 * Returns the future value of a principal with compound interest and optional
 * regular deposits.
 *
 * The interest of a period is `rate / periodsPerYear` percent, and a deposit is
 * made once in each period, at its end or at its start. It is the `FV` of a
 * spreadsheet. The value is worked out in floating point and rounded once, so
 * a very large one can be some minor units off.
 *
 * @throws {@link RangeError} When the principal or deposit is not money, the
 * currencies differ, `rate` is negative or not finite, `periodsPerYear` is not
 * a whole number of 1 or more, `years` does not make a whole number of periods
 * from 0 to 1000000, or the result is outside the safe integer range.
 * @example
 * calculateCompoundInterest({ principal: { amount: 100000, currency: "USD" }, rate: 10, years: 2 }) // { amount: 121000, currency: "USD" }
 * calculateCompoundInterest({ principal: { amount: 0, currency: "USD" }, rate: 12, years: 1, periodsPerYear: 12, deposit: { amount: 100000, currency: "USD" } }) // { amount: 1268250, currency: "USD" }
 * @see {@link calculateLoanPayment}
 */
export function calculateCompoundInterest({
    principal,
    rate,
    years,
    periodsPerYear = 1,
    deposit,
    isDepositAtStart = false,
    mode = "halfExpand",
}: CalculateCompoundInterestArgumentsType): MoneyType {
    const name = "calculateCompoundInterest";
    assertMoney(principal, name, "principal");
    if (deposit !== undefined) {
        assertCurrencyOf(deposit, principal.currency, name, "deposit");
    }
    assertRate(rate, periodsPerYear, name, "periodsPerYear");
    const periods = multiplyPrecise({ first: years, second: periodsPerYear });
    if (
        periods === undefined ||
        !Number.isInteger(periods) ||
        periods < 0 ||
        periods > maximumPeriods
    ) {
        throw new RangeError(
            `${name}: years must make a whole number of periods from 0 to ${maximumPeriods}, received ${years}`,
        );
    }

    const interest = rate / 100 / periodsPerYear;
    const grown = principal.amount * (1 + interest) ** periods;
    let saved = 0;
    if (deposit !== undefined) {
        const factor =
            interest === 0
                ? periods
                : (Math.expm1(periods * Math.log1p(interest)) / interest) *
                  (isDepositAtStart ? 1 + interest : 1);
        saved = deposit.amount * factor;
    }

    return roundMoney(grown + saved, principal.currency, mode, name);
}
