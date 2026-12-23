import type { RoundingModeType } from "@sgx4u/number-toolkit";
import type { MoneyType } from "../types/money.type.js";
import type { TaxType, TaxBreakdownType } from "../types/tax.type.js";
import { divideRounded, type RatioType, requireRatio } from "./decimal.util.js";
import { toMoney } from "./money.util.js";

/** The most taxes on one price; compound taxes grow the exact fractions. */
const maximumTaxes = 100;

export type TaxesArgumentsType = {
    /** The net price, or the price with tax when `isIncluded`. */
    money: MoneyType;
    taxes: readonly TaxType[];
    isIncluded: boolean;
    mode: RoundingModeType;
    functionName: string;
};

/** The net, the taxes and the gross of a price that has or lacks the taxes. */
export function getTaxBreakdown({
    money,
    taxes,
    isIncluded,
    mode,
    functionName,
}: TaxesArgumentsType): TaxBreakdownType {
    const { factors, total } = getTaxFactors(taxes, functionName);
    const price = BigInt(money.amount);
    // A tax is its factor of the net, and the net is the gross over 1 + total.
    const scale = isIncluded
        ? {
              numerator: total.denominator,
              denominator: total.denominator + total.numerator,
          }
        : { numerator: 1n, denominator: 1n };
    let left = price < 0n ? -price : price;
    let tax = 0n;
    const lines = factors.map((factor, index) => {
        let amount = divideRounded(
            price * factor.numerator * scale.numerator,
            factor.denominator * scale.denominator,
            mode,
        );
        // Taxes rounded up one by one never exceed the price they are part of.
        if (isIncluded) {
            const size = amount < 0n ? -amount : amount;
            if (size > left) amount = amount < 0n ? -left : left;
            left -= size > left ? left : size;
        }
        tax += amount;

        return {
            name: taxes[index]!.name,
            amount: toMoney(amount, money.currency, functionName),
        };
    });
    const net = isIncluded ? price - tax : price;

    return {
        net: toMoney(net, money.currency, functionName),
        taxes: lines,
        tax: toMoney(tax, money.currency, functionName),
        gross: toMoney(net + tax, money.currency, functionName),
    };
}

/** Each tax as an exact share of the net price, and their sum. */
function getTaxFactors(
    taxes: readonly TaxType[],
    functionName: string,
): { factors: RatioType[]; total: RatioType } {
    if (taxes.length > maximumTaxes) {
        throw new RangeError(
            `${functionName}: taxes must be a list of at most ${maximumTaxes} taxes, received ${taxes.length}`,
        );
    }

    let total: RatioType = { numerator: 0n, denominator: 1n };
    const factors = taxes.map(({ rate, isCompound = false }) => {
        const percent = requireRatio(rate, functionName, "rate");
        const base = isCompound
            ? total.denominator + total.numerator
            : total.denominator;
        const factor = {
            numerator: percent.numerator * base,
            denominator: percent.denominator * 100n * total.denominator,
        };
        total = addRatios(total, factor);

        return factor;
    });

    return { factors, total };
}

/** The sum of two fractions, in lowest terms. */
function addRatios(first: RatioType, second: RatioType): RatioType {
    const numerator =
        first.numerator * second.denominator +
        second.numerator * first.denominator;
    const denominator = first.denominator * second.denominator;
    let divisor = numerator;
    let rest = denominator;
    while (rest !== 0n) [divisor, rest] = [rest, divisor % rest];

    return {
        numerator: numerator / divisor,
        denominator: denominator / divisor,
    };
}
