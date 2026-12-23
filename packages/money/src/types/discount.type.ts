import type { MoneyType } from "./money.type.js";

/** A discount: a percentage of the price, or a fixed amount. */
export type DiscountType =
    | {
          /** The percentage taken off, from 0 to 100: 15 is 15%. */
          percent: number;
          amount?: never;
      }
    | {
          /** The amount taken off: 0 or more, in the currency of the price. */
          amount: MoneyType;
          percent?: never;
      };
