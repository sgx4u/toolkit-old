import { gstinStateNameByCode } from "../data/gstin-state-names.data.js";
import { parsePan } from "../parse-pan/parse-pan.js";
import type { ParsedGstinType } from "./parse-gstin.type.js";

const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * Reads an Indian GST identification number and verifies its check digit.
 *
 * Letter case and spaces around the text do not matter. Only the 15 character
 * number of a regular taxpayer, with `Z` in place 14, is read. Text of
 * another shape, an unknown state code, a PAN that `parsePan` rejects and a
 * wrong check digit give `undefined`. A result does not show that the number
 * is registered. Nothing throws.
 *
 * @example
 * parseGstin("27ABCPD1234F1ZC")
 * // { gstin: "27ABCPD1234F1ZC", stateCode: "27", stateName: "Maharashtra", pan: "ABCPD1234F", entityNumber: "1", checkCharacter: "C" }
 * parseGstin("27ABCPD1234F1ZD") // undefined
 * @see {@link parsePan} Reads the PAN inside it.
 */
export function parseGstin(text: string): ParsedGstinType | undefined {
    const trimmed = text.trim();
    if (!/^\d{2}[a-z]{5}\d{4}[a-z][1-9a-z]z[0-9a-z]$/i.test(trimmed)) {
        return undefined;
    }

    const gstin = trimmed.toUpperCase();
    const stateCode = gstin.slice(0, 2);
    const stateName = gstinStateNameByCode[stateCode];
    const pan = gstin.slice(2, 12);
    const checkCharacter = gstin.charAt(14);
    if (
        stateName === undefined ||
        parsePan(pan) === undefined ||
        checkCharacter !== getCheckCharacter(gstin.slice(0, 14))
    ) {
        return undefined;
    }

    return {
        gstin,
        stateCode,
        stateName,
        pan,
        entityNumber: gstin.charAt(12),
        checkCharacter,
    };
}

/** Computes the base 36 check digit of the first 14 characters. */
function getCheckCharacter(body: string): string {
    let sum = 0;
    for (let index = 0; index < body.length; index += 1) {
        const product =
            alphabet.indexOf(body.charAt(index)) * (index % 2 === 0 ? 1 : 2);
        sum += Math.floor(product / 36) + (product % 36);
    }

    return alphabet.charAt((36 - (sum % 36)) % 36);
}
