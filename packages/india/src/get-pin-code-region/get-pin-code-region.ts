import type { PinCodeRegionType } from "./get-pin-code-region.type.js";

const regions = [
    "Northern",
    "Northern",
    "Western",
    "Western",
    "Southern",
    "Southern",
    "Eastern",
    "Eastern",
    "Army Postal Service",
];

// First and last two digits of each circle, from India Post's PIN page,
// checked 2026-11-30: https://uat.indiapost.gov.in/MBE/Pages/Content/Pincode.aspx
const circles: readonly (readonly [number, number, string])[] = [
    [11, 11, "Delhi"],
    [12, 13, "Haryana"],
    [14, 16, "Punjab"],
    [17, 17, "Himachal Pradesh"],
    [18, 19, "Jammu & Kashmir"],
    [20, 28, "Uttar Pradesh and Uttarakhand"],
    [30, 34, "Rajasthan"],
    [36, 39, "Gujarat"],
    [40, 44, "Maharashtra"],
    [45, 49, "Madhya Pradesh and Chhattisgarh"],
    [50, 53, "Andhra Pradesh"],
    [56, 59, "Karnataka"],
    [60, 64, "Tamil Nadu"],
    [67, 69, "Kerala"],
    [70, 74, "West Bengal"],
    [75, 77, "Odisha"],
    [78, 78, "Assam"],
    [79, 79, "North Eastern"],
    [80, 85, "Bihar and Jharkhand"],
    [90, 99, "Army Postal Service"],
];

/**
 * Reads the postal region and circle of an Indian PIN code.
 *
 * A PIN is six digits that do not start with `0`, written together or as
 * `"110 001"`, with spaces around it allowed. Other text gives `undefined`.
 * It does not show that a post office uses the code. Nothing throws.
 *
 * @example
 * getPinCodeRegion("110001") // { region: "Northern", circle: "Delhi" }
 * getPinCodeRegion("350 001") // { region: "Western", circle: undefined }
 * getPinCodeRegion("070001") // undefined
 */
export function getPinCodeRegion(text: string): PinCodeRegionType | undefined {
    const pinCode = text.trim();
    if (!/^[1-9]\d{2} ?\d{3}$/.test(pinCode)) return undefined;

    const prefix = Number(pinCode.slice(0, 2));
    const circle = circles.find(
        ([first, last]) => prefix >= first && prefix <= last,
    )?.[2];

    return { region: regions[Number(pinCode.charAt(0)) - 1]!, circle };
}
