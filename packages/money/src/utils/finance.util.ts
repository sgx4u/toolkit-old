import { roundNumber, type RoundingModeType } from "@sgx4u/number-toolkit";
import type { CalculateLoanPaymentArgumentsType } from "../calculate-loan-payment/calculate-loan-payment.type.js";
import type { MoneyType } from "../types/money.type.js";
import { divideRounded } from "./decimal.util.js";
import { assertMoney, toMoney } from "./money.util.js";

/** The most payments: 1000 years of months fit. */
const maximumPayments = 12_000;

/**
 * A floating-point amount of minor units as money, or a `RangeError` when it
 * is too large.
 */
export function roundMoney(
    value: number,
    currency: string,
    mode: RoundingModeType,
    functionName: string,
): MoneyType {
    return toMoney(
        roundNumber({ value, mode }) ?? value,
        currency,
        functionName,
    );
}

/** Throws unless `rate` is a yearly percentage and `perYear` a count. */
export function assertRate(
    rate: number,
    perYear: number,
    functionName: string,
    argument: string,
): void {
    if (!(rate >= 0 && rate < Infinity)) {
        throw new RangeError(
            `${functionName}: rate must be a number of 0 or more, received ${rate}`,
        );
    }
    if (!Number.isSafeInteger(perYear) || perYear < 1) {
        throw new RangeError(
            `${functionName}: ${argument} must be a whole number of 1 or more, received ${perYear}`,
        );
    }
}

/** The fixed payment of a loan, with errors that name `functionName`. */
export function getLoanPayment(
    {
        principal,
        rate,
        payments,
        paymentsPerYear = 12,
        mode = "halfExpand",
    }: CalculateLoanPaymentArgumentsType,
    functionName: string,
): MoneyType {
    assertMoney(principal, functionName, "principal");
    assertRate(rate, paymentsPerYear, functionName, "paymentsPerYear");
    if (principal.amount < 0) {
        throw new RangeError(
            `${functionName}: principal.amount must be 0 or more, received ${principal.amount}`,
        );
    }
    if (
        !Number.isInteger(payments) ||
        payments < 1 ||
        payments > maximumPayments
    ) {
        throw new RangeError(
            `${functionName}: payments must be a whole number from 1 to ${maximumPayments}, received ${payments}`,
        );
    }

    const interest = rate / 100 / paymentsPerYear;
    if (interest === 0) {
        return toMoney(
            divideRounded(BigInt(principal.amount), BigInt(payments), mode),
            principal.currency,
            functionName,
        );
    }

    const payment =
        (principal.amount * interest) /
        -Math.expm1(-payments * Math.log1p(interest));

    return roundMoney(payment, principal.currency, mode, functionName);
}
