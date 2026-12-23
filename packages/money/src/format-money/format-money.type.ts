import type { CurrencyDisplayType } from "../types/currency-display.type.js";
import type { MoneyType } from "../types/money.type.js";

export type FormatMoneyArgumentsType = {
    /** The value to write. */
    money: MoneyType;
    /**
     * The locale to write for.
     *
     * @defaultValue `"en"`
     */
    locale?: string;
    /**
     * How the currency is written.
     *
     * @defaultValue `"symbol"`
     */
    currencyDisplay?: CurrencyDisplayType;
};
