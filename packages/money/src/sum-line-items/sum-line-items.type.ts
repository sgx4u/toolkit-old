import type { RoundingModeType } from "@sgx4u/number-toolkit";
import type { MoneyType } from "../types/money.type.js";
import type { DiscountType } from "../types/discount.type.js";

export type LineItemType = {
    /** The price of one unit, in the currency of every line. */
    unitPrice: MoneyType;
    /** How many units, 0 or more; 1.5 is one and a half. */
    quantity: number;
    /** What is taken off the whole line, before tax. */
    discount?: DiscountType;
    /**
     * The tax rate of the line in percent, 0 or more.
     *
     * @defaultValue `0`
     */
    taxRate?: number;
};

export type SumLineItemsArgumentsType = {
    /** The lines. */
    lines: readonly LineItemType[];
    /**
     * The code of every line, in capital letters. It is needed when `lines` may
     * be empty.
     *
     * @defaultValue The currency of the first line
     */
    currency?: string;
    /**
     * Whether the unit prices include tax.
     *
     * @defaultValue `false`
     */
    isTaxIncluded?: boolean;
    /**
     * How a value between two minor units is rounded.
     *
     * @defaultValue `"halfExpand"`
     */
    mode?: RoundingModeType;
};

export type LineItemsTotalType = {
    /** The lines before discounts, as the prices are written. */
    subtotal: MoneyType;
    /** What the line discounts take off. */
    discount: MoneyType;
    /** The total without tax. */
    net: MoneyType;
    /** The tax of every rate together. */
    tax: MoneyType;
    /** The total to pay. */
    total: MoneyType;
    /** The net amount and the tax of each rate. */
    taxes: { rate: number; net: MoneyType; tax: MoneyType }[];
};
