import type { ParcelCarrierType } from "../get-parcel-carrier/get-parcel-carrier.type.js";
import { isAsciiDigits } from "./checksum.util.js";

const fedexExpressWeights = [3, 1, 7, 3, 1, 7, 3, 1, 7, 3, 1];
const s10Weights = [8, 6, 4, 2, 3, 5, 9, 7];

/**
 * Names the first carrier whose tracking-number rule `text` passes.
 *
 * Spaces and hyphens are ignored. Letters are read without ASCII case.
 * The order is UPS, USPS, FedEx, then DHL.
 */
export function detectParcelCarrier(
    text: string,
): ParcelCarrierType | undefined {
    const compact = compactTrackingText(text);
    if (compact === undefined) return undefined;
    if (isUpsTrackingNumber(compact)) return "ups";
    if (isUspsTrackingNumber(compact)) return "usps";
    if (isFedexTrackingNumber(compact)) return "fedex";
    if (isDhlTrackingNumber(compact)) return "dhl";

    return undefined;
}

/** Whether `text` passes `carrier`'s tracking-number rule. */
export function matchesParcelCarrier(
    text: string,
    carrier: ParcelCarrierType,
): boolean {
    const compact = compactTrackingText(text);
    if (compact === undefined) return false;
    if (carrier === "ups") return isUpsTrackingNumber(compact);
    if (carrier === "fedex") return isFedexTrackingNumber(compact);
    if (carrier === "usps") return isUspsTrackingNumber(compact);

    return isDhlTrackingNumber(compact);
}

/**
 * Compact form of `text` with spaces and hyphens removed and ASCII
 * letters upper-cased, or `undefined` when another character remains.
 */
function compactTrackingText(text: string): string | undefined {
    let compact = "";
    for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        if (code === 32 || code === 45) continue;
        if (code >= 48 && code <= 57) {
            compact += text.charAt(index);
            continue;
        }
        if (code >= 65 && code <= 90) {
            compact += text.charAt(index);
            continue;
        }
        if (code >= 97 && code <= 122) {
            compact += String.fromCharCode(code - 32);
            continue;
        }

        return undefined;
    }

    return compact.length === 0 ? undefined : compact;
}

/** Whether `compact` is a UPS `1Z` tracking number. */
function isUpsTrackingNumber(compact: string): boolean {
    if (compact.length !== 18 || !compact.startsWith("1Z")) return false;
    if (!isAsciiDigit(compact.charCodeAt(17))) return false;

    return passesMod10(compact.slice(2, 17), compact.charAt(17), 1, 2);
}

/** Whether `compact` is a FedEx tracking number of a known form. */
function isFedexTrackingNumber(compact: string): boolean {
    if (!isAsciiDigits(compact)) return false;
    if (compact.length === 12) return passesFedexExpress(compact);
    if (compact.length === 15) {
        return passesMod10(compact.slice(0, 14), compact.charAt(14), 1, 3);
    }
    if (compact.length === 20) return passesFedexSmartPost20(compact);
    if (compact.length === 22 && compact.startsWith("92")) {
        return passesMod10(compact.slice(0, 21), compact.charAt(21), 3, 1);
    }
    if (compact.length === 22 && compact.startsWith("96")) {
        return passesMod10(compact.slice(7, 21), compact.charAt(21), 1, 3);
    }

    return false;
}

/** Whether `compact` is a USPS 20- or 22-digit number or a UPU S10 number. */
function isUspsTrackingNumber(compact: string): boolean {
    if (compact.length === 13) return isUspsS10TrackingNumber(compact);
    if (!isAsciiDigits(compact)) return false;
    if (compact.length === 20) return isUspsTwentyDigit(compact);
    if (compact.length !== 22 || !startsWithImpbPrefix(compact)) return false;

    return passesMod10(compact.slice(0, 21), compact.charAt(21), 3, 1);
}

/** Whether `compact` is a 10-digit DHL Express tracking number. */
function isDhlTrackingNumber(compact: string): boolean {
    if (compact.length !== 10 || !isAsciiDigits(compact)) return false;

    return Number(compact.slice(0, 9)) % 7 === compact.charCodeAt(9) - 48;
}

/**
 * Whether `serial` and `checkDigit` pass the alternating mod-10 check
 * with the given even and odd multipliers.
 */
function passesMod10(
    serial: string,
    checkDigit: string,
    evensMultiplier: number,
    oddsMultiplier: number,
): boolean {
    let evenSum = 0;
    let oddSum = 0;
    for (let index = 0; index < serial.length; index += 1) {
        const value = mappedTrackingValue(serial.charCodeAt(index));
        if (index % 2 === 0) evenSum += value;
        else oddSum += value;
    }

    const keySum = evenSum * evensMultiplier + oddSum * oddsMultiplier;
    return (10 - (keySum % 10)) % 10 === checkDigit.charCodeAt(0) - 48;
}

/**
 * UPS and mod-10 mapping of one compact character: a digit keeps its
 * value, a letter becomes `(code - 3) % 10`.
 */
function mappedTrackingValue(code: number): number {
    if (code >= 48 && code <= 57) return code - 48;

    return (code - 3) % 10;
}

/** Whether `code` is an ASCII digit. */
function isAsciiDigit(code: number): boolean {
    return code >= 48 && code <= 57;
}

/** Whether `compact` passes the FedEx Express 12-digit check. */
function passesFedexExpress(compact: string): boolean {
    let sum = 0;
    for (let index = 0; index < 11; index += 1) {
        sum += (compact.charCodeAt(index) - 48) * fedexExpressWeights[index]!;
    }

    return (sum % 11) % 10 === compact.charCodeAt(11) - 48;
}

/** Whether a 20-digit FedEx SmartPost number passes its mod-10 check. */
function passesFedexSmartPost20(compact: string): boolean {
    const serial = compact.slice(0, 19);
    const payload = serial.startsWith("92") ? serial : `92${serial}`;

    return passesMod10(payload, compact.charAt(19), 3, 1);
}

/** Whether `compact` is a 13-character UPU S10 number ending in `US`. */
function isUspsS10TrackingNumber(compact: string): boolean {
    if (!isAsciiLetter(compact.charCodeAt(0))) return false;
    if (!isAsciiLetter(compact.charCodeAt(1))) return false;
    if (compact.charAt(11) !== "U" || compact.charAt(12) !== "S") return false;
    if (!isAsciiDigit(compact.charCodeAt(10))) return false;

    for (let index = 2; index < 10; index += 1) {
        if (!isAsciiDigit(compact.charCodeAt(index))) return false;
    }

    return passesS10(compact.slice(2, 10), compact.charAt(10));
}

/** Whether `code` is an ASCII letter. */
function isAsciiLetter(code: number): boolean {
    return code >= 65 && code <= 90;
}

/** Whether `serial` and `checkDigit` pass the UPU S10 mod-11 check. */
function passesS10(serial: string, checkDigit: string): boolean {
    let sum = 0;
    for (let index = 0; index < 8; index += 1) {
        sum += (serial.charCodeAt(index) - 48) * s10Weights[index]!;
    }

    const remainder = sum % 11;
    const check = remainder === 1 ? 0 : remainder === 0 ? 5 : 11 - remainder;

    return check === checkDigit.charCodeAt(0) - 48;
}

/**
 * Whether a 20-digit `compact` passes the USPS 20 check, or the USPS 91
 * check that prepends `91` when the serial does not start with `9[1-5]`.
 */
function isUspsTwentyDigit(compact: string): boolean {
    const serial = compact.slice(0, 19);
    const checkDigit = compact.charAt(19);
    if (passesMod10(serial, checkDigit, 3, 1)) return true;
    if (startsWithImpbPrefix(serial)) return false;

    return passesMod10(`91${serial}`, checkDigit, 3, 1);
}

/** Whether `compact` starts with the IMpb prefix `9[1-5]`. */
function startsWithImpbPrefix(compact: string): boolean {
    return (
        compact.charAt(0) === "9" &&
        compact.charAt(1) >= "1" &&
        compact.charAt(1) <= "5"
    );
}
