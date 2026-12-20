import { readTextArguments } from "../utils/arguments.util.js";
import type { IsNumericStringArgumentsType } from "./is-numeric-string.type.js";

/**
 * Reports whether the text is an ASCII number.
 *
 * The call takes the text itself or one arguments object. Digits are
 * required. `allowSign` accepts one leading `+` or `-`. `allowDecimal`
 * accepts one dot with digits on both sides. Empty text gives `false`.
 * Nothing throws and no input is mutated.
 *
 * @example
 * isNumericString("42") // true
 * isNumericString("") // false
 * isNumericString("-1") // false
 * isNumericString({ text: "-1", allowSign: true }) // true
 * isNumericString({ text: "1.5", allowDecimal: true }) // true
 * @see {@link isPort} Checks a port as a digit string with no sign.
 * @see {@link isLatLong} Checks a latitude and longitude pair.
 * @see {@link isSemVer} Checks a Semantic Versioning version.
 */
export function isNumericString(
    input: string | IsNumericStringArgumentsType,
): boolean {
    const {
        text,
        allowSign = false,
        allowDecimal = false,
    } = readTextArguments<IsNumericStringArgumentsType>(input);
    if (text.length === 0) return false;

    let index = 0;
    const first = text.charAt(0);
    if (allowSign && (first === "+" || first === "-")) index = 1;

    const integerEnd = skipDigits(text, index);
    if (integerEnd === index) return false;
    if (integerEnd === text.length) return true;
    if (!allowDecimal || text.charAt(integerEnd) !== ".") return false;

    const fractionEnd = skipDigits(text, integerEnd + 1);
    return fractionEnd > integerEnd + 1 && fractionEnd === text.length;
}

/** The index after the ASCII digits that start at `start`. */
function skipDigits(text: string, start: number): number {
    let index = start;
    while (index < text.length) {
        const code = text.charCodeAt(index);
        if (code < 48 || code > 57) break;
        index += 1;
    }

    return index;
}
