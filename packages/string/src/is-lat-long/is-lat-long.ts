/**
 * Reports whether the text is a `latitude, longitude` pair.
 *
 * Spaces around the comma are optional. Latitude is from -90 through 90
 * and longitude is from -180 through 180, including the endpoints. A
 * number may be a decimal. A leading `+` is accepted. Empty text gives
 * `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isLatLong("12.5, 77.5") // true
 * isLatLong("91, 0") // false
 * isLatLong("+12.5,-77.5") // true
 * @see {@link isNumericString} Checks one ASCII number.
 */
export function isLatLong(text: string): boolean {
    const comma = text.indexOf(",");
    if (comma === -1 || text.indexOf(",", comma + 1) !== -1) return false;

    const latitudeText = trimJsWhitespace(text.slice(0, comma), false, true);
    const longitudeText = trimJsWhitespace(text.slice(comma + 1), true, false);
    if (!isLatLongNumber(latitudeText) || !isLatLongNumber(longitudeText)) {
        return false;
    }

    const latitude = Number(latitudeText);
    const longitude = Number(longitudeText);
    return (
        Number.isFinite(latitude) &&
        Number.isFinite(longitude) &&
        latitude >= -90 &&
        latitude <= 90 &&
        longitude >= -180 &&
        longitude <= 180
    );
}

/**
 * Trims JavaScript whitespace from the start and/or the end of `text`.
 */
function trimJsWhitespace(
    text: string,
    trimStart: boolean,
    trimEnd: boolean,
): string {
    let start = 0;
    let end = text.length;
    if (trimStart) {
        while (start < end && isJsWhitespace(text.charCodeAt(start))) {
            start += 1;
        }
    }
    if (trimEnd) {
        while (end > start && isJsWhitespace(text.charCodeAt(end - 1))) {
            end -= 1;
        }
    }

    return text.slice(start, end);
}

/** Whether `text` is an optional sign, digits, and an optional fraction. */
function isLatLongNumber(text: string): boolean {
    if (text.length === 0) return false;

    let index = 0;
    const first = text.charAt(0);
    if (first === "+" || first === "-") index = 1;

    const integerEnd = skipDigits(text, index);
    if (integerEnd === index) return false;
    if (integerEnd === text.length) return true;
    if (text.charAt(integerEnd) !== ".") return false;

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

/** Whitespace that JavaScript `\s` matches. */
function isJsWhitespace(code: number): boolean {
    return /\s/u.test(String.fromCharCode(code));
}
