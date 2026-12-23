// A year of this or the last century, a month and a day.
const year = String.raw`(?:19|20)\d\d`;
const month = String.raw`(?:0?[1-9]|1[0-2])`;
const day = String.raw`(?:0?[1-9]|[12]\d|3[01])`;
// The time that may follow a date, also in the name of a log file.
const timeAfterDate = String.raw`(?:(?:[T _-]|, ?| at )(?:\d{6}(?!\d)|(?:[01]\d|2[0-3])(?:[.:h-][0-5]\d){1,2}(?:[.,]\d+)?))?`;

// Every expression is linear: a run can only be entered at its start, or the
// match has a fixed longest length.
const dateShape = new RegExp(
    String.raw`(?<!\d[-./]?)(?:${year}([-./])${month}\1${day}|(?:${day}([-./])${month}|${month}([-./])${day})(?:\2|\3)(?:${year}|\d\d)|${year}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01]))${timeAfterDate}(?![-./]?\d)`,
    "g",
);
const clockShape =
    /(?<!\d)(?:[01]?\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:[.,]\d+)?)?(?!\d)/g;
const dottedHoursShape =
    /(?<![\d.])(?:[01]?\d|2[0-3])\.[0-5]\d ?[-–] ?(?:[01]?\d|2[0-3])\.[0-5]\d(?![\d.])/g;
// Seconds or a place with four or more decimals.
const decimalShape = /(?<![\d.])\d+\.\d{4,}(?!\.?\d)/g;
const dottedShape = /(?<![\d.])\d+(?:\.\d+){2,}(?!\.?\d)/g;
const hyphenatedShape = /(?<!\d-?)\d+(?:-\d+)+(?!-?\d)/g;
// A year and a running number, as in `2024-000123` or `2024/15/000981`.
const serialShape =
    /(?<!\d[-./]?)(?:19|20)\d\d(?:[-./]\d{1,3})?[-./](?:0\d{3,}|\d{5,})(?![-./]?\d)/g;
// Digits joined by marks after a word or sign that says they are not a phone.
const labelledShape =
    /(?<=(?:#|\b(?:SKU|Ref|REF|ref|Order|ORDER|order|Invoice|INVOICE|invoice)\b[.:]?) ?)\d+(?:[-./]\d+)+/g;
const spacedThousandsShape =
    /(?<!\d[ .]?)\d{1,3}(?:(?: \d{3}){2,}|(?:\.\d{3}){2,})(?![ .]?\d)/g;
const pricedShape =
    /(?<=(?:[$€£₹¥]|\b(?:INR|USD|EUR|GBP|Rs\.?)) ?)\d+(?:[ .,]\d{2,3})*(?!\d)/g;
// Milliseconds since 1970, from 2017 to 2033.
const epochShape = /(?<![\d+])1[5-9]\d{11}(?!\d)/g;

// The most digits a phone number holds.
const mostPhoneDigits = 15;

/**
 * Writes `|` over the dates, times, versions, IP addresses, decimals, amounts
 * and reference numbers of a text, so that none is read as a phone number.
 * The length stays, so an index into the result is an index into `text`.
 *
 * @example
 * hideMachineText("at 10:30") // "at |||||"
 */
export function hideMachineText(text: string): string {
    return [
        dateShape,
        clockShape,
        dottedHoursShape,
        serialShape,
        labelledShape,
        pricedShape,
        epochShape,
        decimalShape,
    ]
        .reduce((hidden, shape) => hidden.replace(shape, cover), text)
        .replace(dottedShape, (value) =>
            isVersionOrAddress(value) ? cover(value) : value,
        )
        .replace(spacedThousandsShape, (value, offset: number, all: string) =>
            isAmount(value, all.slice(offset + value.length))
                ? cover(value)
                : value,
        )
        .replace(hyphenatedShape, (value) =>
            value.replaceAll("-", "").length > mostPhoneDigits
                ? cover(value)
                : value,
        );
}

/** As many `|` as `value` has characters. */
function cover(value: string): string {
    return "|".repeat(value.length);
}

/**
 * Whether dotted numbers are a version or an IPv4 address. A version has a
 * group of one digit after the first, or four groups or more with a long one.
 * A number that starts with `0` is not an address.
 */
function isVersionOrAddress(value: string): boolean {
    const groups = value.split(".");
    const isAddress =
        groups.length === 4 &&
        !value.startsWith("0") &&
        groups.every((group) => group.length <= 3 && Number(group) <= 255);
    const hasShortGroup = groups.slice(1).some((group) => group.length === 1);
    const hasLongGroup =
        groups.length > 3 && groups.some((group) => group.length > 4);

    return isAddress || hasShortGroup || hasLongGroup;
}

/** Whether numbers in groups of three are an amount: `000` or cents end it. */
function isAmount(value: string, after: string): boolean {
    return value.endsWith("000") || /^[.,]\d\d(?!\d)/.test(after);
}
