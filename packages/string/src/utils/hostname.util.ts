import { domainToPunycode } from "./punycode.util.js";

const letterExpression = /^\p{L}$/u;
const markExpression = /^\p{M}$/u;
const letterOrMarkExpression = /^[\p{L}\p{M}]$/u;

/**
 * Reports whether `label` is an ASCII hostname label of 1 to 63 characters.
 *
 * Letters, digits and inner hyphens are allowed. The label cannot start or
 * end with a hyphen.
 *
 * @example
 * isAsciiHostnameLabel("example") // true
 * isAsciiHostnameLabel("-bad") // false
 */
export function isAsciiHostnameLabel(label: string): boolean {
    if (label.length === 0 || label.length > 63) return false;
    if (!isAsciiLetterOrDigit(label.charCodeAt(0))) return false;
    if (!isAsciiLetterOrDigit(label.charCodeAt(label.length - 1))) {
        return false;
    }

    for (let index = 1; index < label.length - 1; index += 1) {
        const code = label.charCodeAt(index);
        if (!isAsciiLetterOrDigit(code) && code !== 45) return false;
    }

    return true;
}

/**
 * Reports whether `label` is a hostname label of letters in any script,
 * ASCII digits and inner hyphens.
 *
 * Combining marks may follow a letter. The label is 1 to 63 code points.
 *
 * @example
 * isInternationalHostnameLabel("münchen") // true
 */
export function isInternationalHostnameLabel(label: string): boolean {
    return matchesInternationalLabel(label, false);
}

/**
 * Reports whether `label` is an international hostname label that may also
 * contain `_`.
 *
 * @example
 * isUnderscoreHostnameLabel("a_b") // true
 */
export function isUnderscoreHostnameLabel(label: string): boolean {
    return matchesInternationalLabel(label, true);
}

/**
 * Reports whether `label` can be a top-level domain in any script or as
 * punycode.
 *
 * Marks do not count as letters, so `é` is one letter in either form. At
 * least two letters are required.
 *
 * @example
 * isTopLevelLabel("de") // true
 * isTopLevelLabel("xn--p1ai") // true
 */
export function isTopLevelLabel(label: string): boolean {
    if (isInternationalTopLevelLabel(label)) return true;

    return isPunycodeTopLevelLabel(label, true);
}

/**
 * Reports whether `label` is an ASCII top-level domain: two or more letters,
 * or a punycode label.
 *
 * @example
 * isAsciiTopLevelLabel("COM") // true
 * isAsciiTopLevelLabel("c0m") // false
 */
export function isAsciiTopLevelLabel(label: string): boolean {
    if (label.length >= 2 && label.length <= 63 && isAsciiLetters(label)) {
        return true;
    }

    return isPunycodeTopLevelLabel(label, false);
}

/**
 * Reports whether `text` contains a code unit outside ASCII.
 *
 * @example
 * hasNonAscii("münchen") // true
 */
export function hasNonAscii(text: string): boolean {
    for (let index = 0; index < text.length; index += 1) {
        if (text.charCodeAt(index) > 127) return true;
    }

    return false;
}

/**
 * Reports whether the labels of a hostname fit DNS in their ASCII form: each
 * label at most 63 characters and the whole name at most 253.
 *
 * A label with a letter outside ASCII is measured as its punycode, which is
 * longer than the label as written. A label punycode cannot hold does not
 * fit. An underscore counts as one character.
 *
 * @example
 * fitsDnsLengths(["münchen", "de"]) // true
 * fitsDnsLengths(["ü".repeat(58), "de"]) // false
 */
export function fitsDnsLengths(labels: readonly string[]): boolean {
    let length = labels.length - 1;
    for (const label of labels) {
        const ascii = hasNonAscii(label)
            ? domainToPunycode(label.replaceAll("_", "a"))
            : label;
        if (ascii === undefined || ascii.length > 63) return false;

        length += ascii.length;
    }

    return length <= 253;
}

/** Whether `label` matches the international or underscore label rules. */
function matchesInternationalLabel(
    label: string,
    allowUnderscore: boolean,
): boolean {
    const points = Array.from(label);
    if (points.length === 0 || points.length > 63) return false;

    let first = "";
    let last = "";
    let seen = false;
    for (const point of points) {
        if (!seen) {
            first = point;
            seen = true;
        }
        last = point;
    }
    if (!isLabelStart(first, allowUnderscore)) return false;
    if (points.length === 1) return true;
    if (!isLabelEnd(last, allowUnderscore)) return false;

    for (const [index, point] of points.entries()) {
        if (index === 0 || index === points.length - 1) continue;
        if (!isLabelMiddle(point, allowUnderscore)) {
            return false;
        }
    }

    return true;
}

/** Whether `label` is an international top-level name of at least two letters. */
function isInternationalTopLevelLabel(label: string): boolean {
    const points = Array.from(label);
    if (points.length < 2 || points.length > 63) return false;

    let letterCount = 0;
    for (const [index, point] of points.entries()) {
        if (letterExpression.test(point)) {
            letterCount += 1;
            continue;
        }

        if (index === 0 || !markExpression.test(point)) return false;
    }

    return letterCount >= 2;
}

/**
 * Whether `label` is a punycode top-level name. When `allowLetters` is
 * `true`, letters of any script may appear after `xn--`. When `false`, only
 * ASCII letters and digits may appear.
 */
function isPunycodeTopLevelLabel(
    label: string,
    allowLetters: boolean,
): boolean {
    if (label.length < 6 || label.length > 63) return false;

    const prefix = label.slice(0, 4).toLowerCase();
    if (prefix !== "xn--") return false;

    const body = label.slice(4);
    if (body.endsWith("-")) return false;

    for (let index = 0; index < body.length; index += 1) {
        const character = body.charAt(index);
        const code = body.charCodeAt(index);
        if (isAsciiLetterOrDigit(code) || code === 45) continue;
        if (allowLetters && letterExpression.test(character)) continue;

        return false;
    }

    const last = body.charAt(body.length - 1);
    const lastCode = body.charCodeAt(body.length - 1);
    if (isAsciiLetterOrDigit(lastCode)) return true;

    return allowLetters && letterExpression.test(last);
}

/** Whether `code` is `A-Z`, `a-z` or `0-9`. */
function isAsciiLetterOrDigit(code: number): boolean {
    return (
        (code >= 48 && code <= 57) ||
        (code >= 65 && code <= 90) ||
        (code >= 97 && code <= 122)
    );
}

/** Whether every character of `text` is an ASCII letter. */
function isAsciiLetters(text: string): boolean {
    for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        if (!((code >= 65 && code <= 90) || (code >= 97 && code <= 122))) {
            return false;
        }
    }

    return text.length > 0;
}

/** Whether `point` may start a hostname label. */
function isLabelStart(point: string, allowUnderscore: boolean): boolean {
    if (letterExpression.test(point) || isAsciiDigit(point)) return true;

    return allowUnderscore && point === "_";
}

/** Whether `point` may end a hostname label. */
function isLabelEnd(point: string, allowUnderscore: boolean): boolean {
    if (letterOrMarkExpression.test(point) || isAsciiDigit(point)) return true;

    return allowUnderscore && point === "_";
}

/** Whether `point` may sit inside a hostname label. */
function isLabelMiddle(point: string, allowUnderscore: boolean): boolean {
    if (
        letterOrMarkExpression.test(point) ||
        isAsciiDigit(point) ||
        point === "-"
    ) {
        return true;
    }

    return allowUnderscore && point === "_";
}

/** Whether `point` is an ASCII digit. */
function isAsciiDigit(point: string): boolean {
    const code = point.charCodeAt(0);
    return point.length === 1 && code >= 48 && code <= 57;
}
