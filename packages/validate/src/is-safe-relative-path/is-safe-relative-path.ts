import { isFileName } from "../is-file-name/is-file-name.js";

/**
 * Reports whether text is a relative path that cannot leave the folder it is joined to.
 *
 * The check is for Windows and POSIX. The text is split on `/` and `\`.
 * Empty text, a leading separator, a drive such as `C:`, a UNC or device
 * path, any `..` segment, an empty segment from `a//b`, a segment that is
 * not `.` and fails `isFileName`, and a `%` escape that decodes to `.`,
 * `/` or `\` (`%2e`, `%2f`, `%5c`, any case, including double-encoded
 * `%252e`) give `false`. One trailing separator is allowed. The check
 * reads the text only and does not follow symbolic links. After joining,
 * resolve the result and check that it stays inside the folder. Nothing
 * throws and no input is mutated.
 *
 * @example
 * isSafeRelativePath("docs/readme.md") // true
 * isSafeRelativePath("docs\\readme.md") // true
 * isSafeRelativePath("docs/") // true
 * isSafeRelativePath("../secret") // false
 * isSafeRelativePath("a//b") // false
 * isSafeRelativePath("%2e%2e/secret") // false
 * @see {@link isFileName} Checks one path segment.
 * @see {@link isSafeRedirectUrl} Checks a redirect target, not a file path.
 */
export function isSafeRelativePath(text: string): boolean {
    if (text.length === 0) return false;
    if (startsWithSeparator(text)) return false;
    if (hasDrivePrefix(text)) return false;
    if (hasForbiddenPercentEscape(text)) return false;

    const segments = splitPathSegments(text);
    for (const segment of segments) {
        if (segment.length === 0) return false;
        if (segment === "..") return false;
        if (segment === ".") continue;
        if (!isFileName(segment)) return false;
    }

    return true;
}

/** Whether `text` begins with `/` or `\`. */
function startsWithSeparator(text: string): boolean {
    const code = text.charCodeAt(0);
    return code === 47 || code === 92;
}

/** Whether `text` begins with a Windows drive such as `C:`. */
function hasDrivePrefix(text: string): boolean {
    if (text.length < 2) return false;
    if (text.charCodeAt(1) !== 58) return false;

    const code = text.charCodeAt(0);
    return (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
}

/**
 * Whether a `%` escape, including nested encoding, decodes to `.`, `/` or
 * `\`.
 */
function hasForbiddenPercentEscape(text: string): boolean {
    let current = text;
    while (true) {
        const decoded = decodePercentEscapes(current);
        if (decoded.forbidden) return true;
        if (decoded.text === current) return false;

        current = decoded.text;
    }
}

/** Decodes one layer of `%HH` escapes. */
function decodePercentEscapes(text: string): {
    text: string;
    forbidden: boolean;
} {
    let decoded = "";
    let changed = false;
    for (let index = 0; index < text.length; index += 1) {
        if (
            text.charCodeAt(index) === 37 &&
            index + 2 < text.length &&
            isHexDigit(text.charCodeAt(index + 1)) &&
            isHexDigit(text.charCodeAt(index + 2))
        ) {
            const value = hexValue(text, index + 1);
            if (value === 46 || value === 47 || value === 92) {
                return { text, forbidden: true };
            }

            decoded += String.fromCharCode(value);
            index += 2;
            changed = true;
            continue;
        }

        decoded += text.charAt(index);
    }

    return { text: changed ? decoded : text, forbidden: false };
}

/** Splits on `/` and `\`, dropping one trailing empty segment. */
function splitPathSegments(text: string): string[] {
    const segments: string[] = [];
    let current = "";
    for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        if (code === 47 || code === 92) {
            segments.push(current);
            current = "";
            continue;
        }

        current += text.charAt(index);
    }
    segments.push(current);

    if (
        segments.length > 1 &&
        segments[segments.length - 1] === "" &&
        (text.charCodeAt(text.length - 1) === 47 ||
            text.charCodeAt(text.length - 1) === 92)
    ) {
        segments.pop();
    }

    return segments;
}

/** Whether `code` is a hexadecimal digit. */
function isHexDigit(code: number): boolean {
    return (
        (code >= 48 && code <= 57) ||
        (code >= 65 && code <= 70) ||
        (code >= 97 && code <= 102)
    );
}

/** The value of two hexadecimal digits starting at `index`. */
function hexValue(text: string, index: number): number {
    return (
        (hexDigit(text.charCodeAt(index)) << 4) |
        hexDigit(text.charCodeAt(index + 1))
    );
}

/** The value of one hexadecimal digit. */
function hexDigit(code: number): number {
    if (code >= 48 && code <= 57) return code - 48;
    if (code >= 65 && code <= 70) return code - 55;

    return code - 87;
}
