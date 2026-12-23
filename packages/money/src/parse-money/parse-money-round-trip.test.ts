import { describe, expect, it } from "vitest";
import { formatMoney } from "../format-money/format-money.js";
import { formatMoneyCompact } from "../format-money-compact/format-money-compact.js";
import { getCurrencyExponent } from "../get-currency-exponent/get-currency-exponent.js";
import { parseMoney } from "./parse-money.js";

/** Locales whose full output is not read back. */
const unreadFull = new Set(["tok"]);

/** Locales some of whose compact output is not read back. */
const unreadCompact = new Set([
    "blo",
    "bn",
    "bn-IN",
    "kab",
    "km",
    "sat",
    "si",
    "sw",
    "sw-CD",
    "sw-KE",
]);

/** Regions that write money unlike the plain language. */
const regionalLocales = [
    "ar-EG",
    "ar-SA",
    "bn-IN",
    "de-AT",
    "de-CH",
    "en-BE",
    "en-DE",
    "en-IN",
    "es-PE",
    "es-US",
    "fr-CA",
    "fr-CH",
    "kea-CV",
    "pt-CV",
    "pt-PT",
    "sw-KE",
];

/**
 * Every language `Intl` can format in, found by trying each code of two or
 * three letters, and the regions above.
 */
function readLocales(): string[] {
    const letters = [..."abcdefghijklmnopqrstuvwxyz"];
    const two = letters.flatMap((first) => letters.map((next) => first + next));
    const three = two.flatMap((start) => letters.map((last) => start + last));

    return [
        ...Intl.NumberFormat.supportedLocalesOf([...two, ...three]),
        ...regionalLocales,
    ];
}

describe("parseMoney round trip", () => {
    it(
        "reads back what is written, and never another amount",
        { timeout: 60_000 },
        () => {
            const currencies = Intl.supportedValuesOf("currency");
            const locales = readLocales();
            // Each locale takes the next few currencies, so that all are used,
            // and those with unusual digits or marks.
            const perLocale = Math.max(
                3,
                Math.ceil(currencies.length / locales.length),
            );
            const failures: string[] = [];
            for (const [index, locale] of locales.entries()) {
                const taken = Array.from(
                    { length: perLocale },
                    (_, next) =>
                        currencies[
                            (index * perLocale + next) % currencies.length
                        ]!,
                );
                for (const currency of [...taken, "USD", "IQD", "XOF", "CLF"]) {
                    const unit = 10 ** getCurrencyExponent(currency);
                    for (const [write, amount, unread] of [
                        [formatMoney, -1_234_567, unreadFull],
                        [formatMoneyCompact, 120_000 * unit, unreadCompact],
                    ] as const) {
                        for (const currencyDisplay of [
                            "symbol",
                            "code",
                        ] as const) {
                            const text = write({
                                money: { amount, currency },
                                locale,
                                currencyDisplay,
                            });
                            const read = parseMoney({ text, currency, locale });
                            if (read?.amount === amount) continue;
                            if (read === undefined && unread.has(locale)) {
                                continue;
                            }
                            failures.push(
                                `${locale} ${currency} ${text} ${read?.amount}`,
                            );
                        }
                    }
                }
            }

            expect(failures).toEqual([]);
        },
    );
});
