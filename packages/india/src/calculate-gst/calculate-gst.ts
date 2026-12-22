import { gstinStateNameByCode } from "../data/gstin-state-names.data.js";
import type {
    CalculateGstArgumentsType,
    GstBreakdownType,
} from "./calculate-gst.type.js";

// Section 2(8) of the Union Territory Goods and Services Tax Act, 2017, with
// the code 25 that the merged territory of 26 had.
const unionTerritoryCodes: ReadonlySet<string> = new Set([
    "04",
    "25",
    "26",
    "31",
    "35",
    "38",
    "97",
]);

const largestPaise = 1e15;

/**
 * Splits an amount into its taxable value and Indian GST.
 *
 * A supply inside one state is charged central and state tax, and inside a
 * union territory without a legislature central and union territory tax, each
 * at half the rate. A supply between two of them is charged integrated tax.
 * The codes `25` and `26` are one territory.
 *
 * Money is worked out in whole paise, and half a paisa rounds away from zero.
 * The two halves are always equal, so on a supply inside one state the tax
 * can differ by one paisa from the whole rate rounded once. The taxable amount
 * and the taxes add up to `total` to the paisa. The total is not rounded to
 * whole rupees. It does not add cess.
 *
 * An unknown state code, a rate below zero, a number that is not finite and an
 * amount of ten trillion rupees or more give `undefined`. Nothing throws.
 *
 * @example
 * calculateGst({ amount: 1000, rate: 18, supplierStateCode: "27", placeOfSupplyStateCode: "29" })
 * // { taxableAmount: 1000, centralTax: 0, stateTax: 0, unionTerritoryTax: 0, integratedTax: 180, total: 1180 }
 * calculateGst({ amount: 100, rate: 18, supplierStateCode: "27", placeOfSupplyStateCode: "27", isInclusive: true })
 * // { taxableAmount: 84.74, centralTax: 7.63, stateTax: 7.63, unionTerritoryTax: 0, integratedTax: 0, total: 100 }
 * @see {@link parseGstin} Reads the state code of a GSTIN.
 */
export function calculateGst({
    amount,
    rate,
    supplierStateCode,
    placeOfSupplyStateCode,
    isInclusive = false,
    isInterState = false,
}: CalculateGstArgumentsType): GstBreakdownType | undefined {
    const supplier = findStateName(supplierStateCode);
    const place = findStateName(placeOfSupplyStateCode);
    const paise = toPaise(amount);
    const isPlaceValid = isInterState
        ? /^\d{2}$/.test(placeOfSupplyStateCode)
        : place !== undefined;
    if (
        supplier === undefined ||
        !isPlaceValid ||
        !Number.isFinite(rate) ||
        rate < 0 ||
        !(Math.abs(paise) < largestPaise)
    ) {
        return undefined;
    }

    const isSplit = !isInterState && supplier === place;
    const share = isSplit ? rate / 2 : rate;
    const divisor = isInclusive ? 100 + rate : 100;
    const tax = roundHalfAway((paise * share) / divisor);
    const taxes = isSplit ? tax * 2 : tax;
    const taxable = isInclusive ? paise - taxes : paise;
    const isUnionTerritory =
        isSplit && unionTerritoryCodes.has(supplierStateCode);

    return {
        taxableAmount: taxable / 100,
        centralTax: isSplit ? tax / 100 : 0,
        stateTax: isSplit && !isUnionTerritory ? tax / 100 : 0,
        unionTerritoryTax: isUnionTerritory ? tax / 100 : 0,
        integratedTax: isSplit ? 0 : tax / 100,
        total: (taxable + taxes) / 100,
    };
}

/** Finds the state of a code, and nothing for a name every object has. */
function findStateName(code: string): string | undefined {
    return Object.hasOwn(gstinStateNameByCode, code)
        ? gstinStateNameByCode[code]
        : undefined;
}

/** Turns rupees into whole paise. */
function toPaise(rupees: number): number {
    return roundHalfAway(rupees * 100);
}

/**
 * Rounds to a whole number with a half away from zero, after taking off the
 * error of binary fractions, so that `1.005 * 100` rounds up.
 */
function roundHalfAway(value: number): number {
    const rounded = Math.round(Math.abs(Number(value.toPrecision(15))));

    return value < 0 && rounded > 0 ? -rounded : rounded;
}
