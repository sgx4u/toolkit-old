import { readTextArguments } from "../utils/arguments.util.js";
import { toCount } from "../utils/count.util.js";
import type { IsCuid2ArgumentsType } from "./is-cuid2.type.js";

/**
 * Reports whether the text is a CUID2.
 *
 * The call takes the text itself or one arguments object. The default
 * length is 24, counted in UTF-16 code units. The first character is a
 * lowercase letter and the rest are lowercase letters or digits. `NaN`
 * and a negative length become `0`, and a fraction is cut to a whole
 * number. Empty text gives `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isCuid2("tz4a98xxat96iws9zmbrgj3a") // true
 * isCuid2("a".repeat(24)) // true
 * isCuid2("1".repeat(24)) // false
 * isCuid2("Value") // false
 * @see {@link isCuid} Checks a CUID.
 * @see {@link isUuid} Checks a UUID.
 * @see {@link isNanoId} Checks a NanoID.
 */
export function isCuid2(input: string | IsCuid2ArgumentsType): boolean {
    const { text, length = 24 } =
        readTextArguments<IsCuid2ArgumentsType>(input);
    const expected = toCount(length);
    if (text.length !== expected || text.length === 0) return false;

    const first = text.charCodeAt(0);
    if (first < 97 || first > 122) return false;

    for (let index = 1; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        const allowed =
            (code >= 97 && code <= 122) || (code >= 48 && code <= 57);
        if (!allowed) return false;
    }

    return true;
}
