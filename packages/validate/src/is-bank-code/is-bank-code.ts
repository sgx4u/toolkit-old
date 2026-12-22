import { isAbaRoutingNumber } from "../is-aba-routing-number/is-aba-routing-number.js";
import { toAsciiUpperCase } from "../utils/ascii-case.util.js";
import { isAsciiDigits } from "../utils/checksum.util.js";
import { passesMod1110 } from "../utils/mod11-10.util.js";
import type { IsBankCodeArgumentsType } from "./is-bank-code.type.js";

/**
 * Reports whether text is a national bank code for `country`.
 *
 * `country` is required, so the call takes one arguments object. Only the
 * shape is checked, and a check digit where the country publishes one. The
 * answer does not say that the code is issued. `GB` is a sort code of six
 * digits or `12-34-56`. `AU` is a BSB of six digits or `123-456`. `IN` is
 * an IFSC: four letters, `0`, then six letters or digits. `CA` is a routing
 * number as `XXXXX-YYY` or as the nine-digit electronic form `0YYYXXXXX`.
 * `US` is an ABA routing number, by the rules of `isAbaRoutingNumber`.
 * Other known countries use the digit or letter lengths in the JSDoc of
 * `listBankCodeCountries`. An unknown country, empty text and a shape that
 * does not match give `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isBankCode({ text: "12-34-56", country: "GB" }) // true
 * isBankCode({ text: "123-456", country: "AU" }) // true
 * isBankCode({ text: "SBIN0001234", country: "IN" }) // true
 * isBankCode({ text: "021000021", country: "US" }) // true
 * isBankCode({ text: "12-34-56", country: "ZZ" }) // false
 * @see {@link listBankCodeCountries} Lists the countries this check knows.
 * @see {@link isAbaRoutingNumber} Checks a US ABA routing number.
 * @see {@link isIban} Checks an international bank account number.
 * @see {@link isBic} Checks a BIC.
 */
export function isBankCode({
    text,
    country,
}: IsBankCodeArgumentsType): boolean {
    const code = toAsciiUpperCase(country);
    if (code === "US") return isAbaRoutingNumber(text);
    if (code === "GB" || code === "IE") {
        return isDigitCode(text, 6) || isHyphenGroups(text, 2, 2, 2);
    }
    if (code === "AU") {
        return isDigitCode(text, 6) || isHyphenGroups(text, 3, 3);
    }
    if (code === "NZ" || code === "ZA") return isDigitCode(text, 6);
    if (code === "IN") return isIfsc(text);
    if (code === "CA") return isCanadianRoutingNumber(text);
    if (code === "AT") return isDigitCode(text, 5);
    if (code === "BE") return isDigitCode(text, 3);
    if (code === "BR" || code === "HK" || code === "KR" || code === "MX") {
        return isDigitCode(text, 3);
    }
    if (code === "TH") return isDigitCode(text, 3);
    if (code === "CZ" || code === "DK" || code === "ES" || code === "NO") {
        return isDigitCode(text, 4);
    }
    if (code === "SK") return isDigitCode(text, 4);
    if (code === "CH") return isSwissIid(text);
    if (code === "CN") return isDigitCode(text, 12) && passesMod1110(text);
    if (code === "PT") return isDigitCode(text, 4);
    if (code === "DE") return isDigitCode(text, 8);
    if (code === "PL") return isPolishSettlementNumber(text);
    if (code === "FI") return isFinnishInstitutionCode(text);
    if (code === "FR") return isDigitCode(text, 5) || isDigitCode(text, 10);
    if (code === "GR") return isDigitCode(text, 7);
    if (code === "IT") return isDigitCode(text, 5) || isDigitCode(text, 10);
    if (code === "JP") return isDigitCode(text, 4) || isDigitCode(text, 7);
    if (code === "SG") return isDigitCode(text, 4) || isDigitCode(text, 7);
    if (code === "TW") return isDigitCode(text, 3) || isDigitCode(text, 7);
    if (code === "NL") return isDutchBankIdentifier(text);
    if (code === "RU") return isDigitCode(text, 9);
    if (code === "SE") return isSwedishClearingNumber(text);

    return false;
}

/** Whether `text` is digit groups of `lengths` joined by hyphens. */
function isHyphenGroups(text: string, ...lengths: number[]): boolean {
    const parts = text.split("-");
    if (parts.length !== lengths.length) return false;

    for (const [index, length] of lengths.entries()) {
        const part = parts[index];
        if (part === undefined || !isDigitCode(part, length)) return false;
    }

    return true;
}

/** IFSC: four letters, `0`, six letters or digits. */
function isIfsc(text: string): boolean {
    if (text.length !== 11) return false;

    const compact = toAsciiUpperCase(text);
    for (let index = 0; index < 4; index += 1) {
        if (!isAsciiLetter(compact.charCodeAt(index))) return false;
    }
    if (compact.charAt(4) !== "0") return false;
    for (let index = 5; index < 11; index += 1) {
        const code = compact.charCodeAt(index);
        if (!isAsciiLetter(code) && !isAsciiDigit(code)) return false;
    }

    return true;
}

/** Canadian paper form `XXXXX-YYY` or electronic form `0YYYXXXXX`. */
function isCanadianRoutingNumber(text: string): boolean {
    if (
        text.length === 9 &&
        text.charAt(5) === "-" &&
        isAsciiDigits(text.slice(0, 5)) &&
        isAsciiDigits(text.slice(6, 9))
    ) {
        return true;
    }

    return text.length === 9 && text.charAt(0) === "0" && isAsciiDigits(text);
}

/** Swiss IID of 3 to 5 digits. */
function isSwissIid(text: string): boolean {
    return isDigitCode(text, 3) || isDigitCode(text, 4) || isDigitCode(text, 5);
}

/**
 * Polish settlement number: 8 digits whose sum with weights 3, 9, 7, 1, 3,
 * 9, 7, 1 is a multiple of 10.
 */
function isPolishSettlementNumber(text: string): boolean {
    if (!isDigitCode(text, 8)) return false;
    const weights = [3, 9, 7, 1, 3, 9, 7, 1];
    let sum = 0;
    for (let index = 0; index < 8; index += 1) {
        sum += Number(text[index]) * weights[index]!;
    }

    return sum % 10 === 0;
}

/**
 * Finnish monetary institution code, whose length follows its prefix: 2
 * digits after `3`, 3 after `4`, `71` or `79`, 4 after `72` to `78`, and 1
 * digit otherwise.
 */
function isFinnishInstitutionCode(text: string): boolean {
    if (!isAsciiDigits(text) || text.length === 0) return false;
    const first = text[0];
    const second = text[1];
    if (first === "3") return text.length === 2;
    if (first === "4") return text.length === 3;
    if (first === "7") {
        if (second === "1" || second === "9") return text.length === 3;
        return (
            second !== undefined &&
            second >= "2" &&
            second <= "8" &&
            text.length === 4
        );
    }

    return text.length === 1;
}

/** Dutch IBAN bank identifier: four ASCII letters. */
function isDutchBankIdentifier(text: string): boolean {
    if (text.length !== 4) return false;

    const compact = toAsciiUpperCase(text);
    for (let index = 0; index < 4; index += 1) {
        if (!isAsciiLetter(compact.charCodeAt(index))) return false;
    }

    return true;
}

/** Swedish clearing number of 4 digits, or 5 digits starting with 8. */
function isSwedishClearingNumber(text: string): boolean {
    if (isDigitCode(text, 4)) return true;

    return isDigitCode(text, 5) && text.charAt(0) === "8";
}

/** Whether `text` is exactly `length` ASCII digits. */
function isDigitCode(text: string, length: number): boolean {
    return text.length === length && isAsciiDigits(text);
}

/** Whether `code` is `A-Z` or `a-z`. */
function isAsciiLetter(code: number): boolean {
    return (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
}

/** Whether `code` is `0-9`. */
function isAsciiDigit(code: number): boolean {
    return code >= 48 && code <= 57;
}
