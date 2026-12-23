import type { ParseCompactNumberArgumentsType } from "./parse-compact-number.type.js";
import { readCompactMultiplier } from "../utils/compact-number.util.js";
import { multiplyDecimals } from "../utils/decimal.util.js";
import { parseLocaleNumber } from "../parse-locale-number/parse-locale-number.js";

/** Invisible marks that set the direction of text. */
const directionMarks = /[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;

/**
 * Reads a short number such as `1.2K` or `2.5 lakh`.
 *
 * The number is one the locale writes, and a suffix may follow it. A suffix is
 * what `Intl.NumberFormat` compact notation writes after a number in the locale,
 * short or long, or one of `K`, `M`, `Mn`, `B`, `Bn`, `T`, `Tn`, `thousand`,
 * `million`, `billion`, `trillion`, `lakh`, `lakhs`, `lac`, `lacs`, `Cr`,
 * `crore`, `crores` and `lakh crore`, in any letter case. Where the two differ, the locale wins, so
 * `B` in Turkish is a thousand, and where a locale has two suffixes that differ
 * by letter case alone, such as `m` and `M` in Tongan, the case written counts. A number without a suffix is read as it is. The
 * number is written in digits, so a word alone, such as the French `mille`, is
 * not read. The
 * result is exact in decimal. Any other suffix, a currency sign or other text
 * gives `undefined`.
 *
 * @example
 * parseCompactNumber("1.1M") // 1100000
 * parseCompactNumber("2.5 lakh") // 250000
 * parseCompactNumber({ text: "1,2 Mio.", locale: "de" }) // 1200000
 * parseCompactNumber("5 km") // undefined
 * @see {@link parseLocaleNumber} Reads a number written in full.
 */
export function parseCompactNumber(
    input: string | ParseCompactNumberArgumentsType,
): number | undefined {
    const { text, locale = "en" } =
        typeof input === "string" ? { text: input } : input;
    const characters = [...text.replace(directionMarks, "").trim()];
    const end = findNumberEnd(characters);
    const value = parseLocaleNumber({
        text: characters.slice(0, end).join(""),
        locale,
    });
    const suffix = characters.slice(end).join("").trim();
    if (value === undefined || suffix === "") return value;

    const multiplier = readCompactMultiplier(suffix, locale);

    return multiplier === undefined
        ? undefined
        : multiplyDecimals(value, multiplier);
}

/** The index after the last digit, or 0 when there is no digit. */
function findNumberEnd(characters: string[]): number {
    let end = characters.length;
    while (end > 0 && !/\p{Nd}/u.test(characters[end - 1] as string)) {
        end -= 1;
    }

    return end;
}
