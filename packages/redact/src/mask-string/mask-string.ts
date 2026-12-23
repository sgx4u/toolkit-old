import { splitGraphemes, type StringUnitType } from "@sgx4u/string-toolkit";
import { readTextArguments } from "../utils/arguments.util.js";
import { toCount } from "../utils/count.util.js";
import { readMaskGrapheme } from "../utils/mask.util.js";
import type { MaskStringArgumentsType } from "./mask-string.type.js";

/**
 * Replaces the middle of `text` with a mask character.
 *
 * The call takes the bare text or one arguments object. Each masked unit
 * becomes one grapheme: the first grapheme of `maskCharacter`. When the
 * visible lengths leave nothing to hide, every unit is masked. A bare
 * string masks every unit. `NaN` and a negative length are `0`.
 * Nothing throws and no input is mutated.
 *
 * @example
 * maskString({ text: "secret", unmaskedStartLength: 1, unmaskedEndLength: 1 }) // "s****t"
 * maskString("ab") // "**"
 * maskString({ text: "1234", unmaskedEndLength: 4 }) // "****"
 * @see {@link maskEmail} Masks the local part of an email address.
 * @see {@link maskCreditCard} Masks the digits of a card number.
 * @see {@link redactSecrets} Replaces API keys, tokens and private keys.
 */
export function maskString(input: string | MaskStringArgumentsType): string {
    const {
        text,
        maskCharacter,
        unmaskedStartLength = 0,
        unmaskedEndLength = 0,
        unit = "grapheme",
    } = readTextArguments<MaskStringArgumentsType>(input);
    const mask = readMaskGrapheme(maskCharacter);
    const start = toCount(unmaskedStartLength);
    const end = toCount(unmaskedEndLength);
    const units = splitUnits(text, unit);
    const length = units.length;
    // Visible parts that cover the text would show all of it.
    const isCovered = start + end >= length;
    let masked = "";
    for (let index = 0; index < length; index += 1) {
        const visible = !isCovered && (index < start || index >= length - end);
        masked += visible ? (units[index] as string) : mask;
    }

    return masked;
}

/** Splits text into graphemes, code points or code units. */
function splitUnits(text: string, unit: StringUnitType): string[] {
    if (unit === "codeUnit") return text.split("");
    if (unit === "codePoint") return Array.from(text);

    return splitGraphemes(text);
}
