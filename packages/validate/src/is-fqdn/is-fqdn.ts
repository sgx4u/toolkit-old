import { readTextArguments } from "../utils/arguments.util.js";
import type { IsFqdnArgumentsType } from "./is-fqdn.type.js";

const letterExpression = /^\p{L}$/u;
const markExpression = /^\p{M}$/u;
const letterOrMarkExpression = /^[\p{L}\p{M}]$/u;

/**
 * Reports whether text is a hostname, not a full URL.
 *
 * The call takes the text itself or one arguments object. Labels are at most
 * 63 characters and the whole name is at most 253, measured in the ASCII
 * form DNS stores, so a label with letters outside ASCII is measured as its
 * punycode. A scheme, path, port,
 * space, or at-sign is rejected. The default rules require a top-level label
 * and reject underscores, wildcards, and letters outside ASCII. Empty text and any other shape give `false`. Nothing throws and no
 * input is mutated.
 *
 * @example
 * isFqdn("example.com") // true
 * isFqdn({ text: "localhost", requireTopLevelDomain: false }) // true
 * isFqdn({ text: "münchen.de", allowInternationalDomain: true }) // true
 * isFqdn("https://example.com") // false
 * @see {@link isEmail} Checks an email address.
 * @see {@link isUrl} Checks a complete URL.
 * @see {@link isTopLevelDomain} Checks an IANA top-level domain.
 */
export function isFqdn(input: string | IsFqdnArgumentsType): boolean {
    const {
        text,
        requireTopLevelDomain = true,
        allowUnderscore = false,
        allowWildcard = false,
        allowInternationalDomain = false,
    } = readTextArguments<IsFqdnArgumentsType>(input);

    return matchesFqdn({
        text,
        requireTopLevelDomain,
        allowUnderscore,
        allowWildcard,
        allowInternationalDomain,
    });
}

/** Whether `text` is a hostname for the given flags. */
function matchesFqdn({
    text,
    requireTopLevelDomain,
    allowUnderscore,
    allowWildcard,
    allowInternationalDomain,
}: {
    text: string;
    requireTopLevelDomain: boolean;
    allowUnderscore: boolean;
    allowWildcard: boolean;
    allowInternationalDomain: boolean;
}): boolean {
    if (text.length === 0 || text.length > 253) return false;
    if (hasForbiddenHostCharacter(text)) return false;
    if (!allowInternationalDomain && hasNonAscii(text)) return false;

    let hostname = text;
    if (hostname.startsWith("*.")) {
        if (!allowWildcard) return false;

        hostname = hostname.slice(2);
    }

    if (hostname.includes("*")) return false;
    if (
        hostname.length === 0 ||
        hostname.startsWith(".") ||
        hostname.endsWith(".") ||
        hostname.includes("..")
    ) {
        return false;
    }

    const labels = hostname.split(".");
    if (requireTopLevelDomain && labels.length < 2) return false;

    for (const [index, label] of labels.entries()) {
        const isLast = index === labels.length - 1;
        if (isLast && requireTopLevelDomain) {
            if (!isTopLevelLabel(label)) return false;

            continue;
        }

        const accepted = allowUnderscore
            ? isUnderscoreHostnameLabel(label)
            : isInternationalHostnameLabel(label);
        if (!accepted) return false;
    }

    return fitsDnsLengths(labels);
}

/** Whether `text` holds a character that cannot appear in a hostname. */
function hasForbiddenHostCharacter(text: string): boolean {
    for (let index = 0; index < text.length; index += 1) {
        const character = text.charAt(index);
        if (
            character === "/" ||
            character === "\\" ||
            character === "?" ||
            character === "#" ||
            character === "@" ||
            character === ":" ||
            character === "[" ||
            character === "]" ||
            /\s/u.test(character)
        ) {
            return true;
        }
    }

    return false;
}

/**
 * Reports whether `label` is a hostname label of letters in any script,
 * ASCII digits and inner hyphens.
 *
 * Combining marks may follow a letter. The label is 1 to 63 code points.
 */
function isInternationalHostnameLabel(label: string): boolean {
    return matchesInternationalLabel(label, false);
}

/**
 * Reports whether `label` is an international hostname label that may also
 * contain `_`.
 */
function isUnderscoreHostnameLabel(label: string): boolean {
    return matchesInternationalLabel(label, true);
}

/**
 * Reports whether `label` can be a top-level domain in any script or as
 * punycode.
 *
 * Marks do not count as letters, so `é` is one letter in either form. At
 * least two letters are required.
 */
function isTopLevelLabel(label: string): boolean {
    if (isInternationalTopLevelLabel(label)) return true;

    return isPunycodeTopLevelLabel(label);
}

/**
 * Reports whether `text` contains a code unit outside ASCII.
 */
function hasNonAscii(text: string): boolean {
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
 */
function fitsDnsLengths(labels: readonly string[]): boolean {
    let length = labels.length - 1;
    for (const label of labels) {
        const ascii = hasNonAscii(label)
            ? toAsciiLabel(label.replaceAll("_", "a"))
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
 * Whether `label` is a punycode top-level name: `xn--` followed by letters
 * of any script, ASCII digits and inner hyphens.
 */
function isPunycodeTopLevelLabel(label: string): boolean {
    if (label.length < 6 || label.length > 63) return false;

    const prefix = label.slice(0, 4).toLowerCase();
    if (prefix !== "xn--") return false;

    const body = label.slice(4);
    if (body.endsWith("-")) return false;

    for (let index = 0; index < body.length; index += 1) {
        const character = body.charAt(index);
        const code = body.charCodeAt(index);
        if (isAsciiLetterOrDigit(code) || code === 45) continue;
        if (letterExpression.test(character)) continue;

        return false;
    }

    const last = body.charAt(body.length - 1);
    const lastCode = body.charCodeAt(body.length - 1);
    if (isAsciiLetterOrDigit(lastCode)) return true;

    return letterExpression.test(last);
}

/** Whether `code` is `A-Z`, `a-z` or `0-9`. */
function isAsciiLetterOrDigit(code: number): boolean {
    return (
        (code >= 48 && code <= 57) ||
        (code >= 65 && code <= 90) ||
        (code >= 97 && code <= 122)
    );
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

/**
 * The ASCII form DNS stores for `label`, read from the platform URL parser,
 * or `undefined` when the parser refuses the label.
 */
function toAsciiLabel(label: string): string | undefined {
    try {
        return new URL(`http://${label}`).hostname;
    } catch {
        return undefined;
    }
}
