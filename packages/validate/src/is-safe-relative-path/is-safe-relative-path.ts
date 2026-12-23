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
 *
 * The text is read once. A decoded character stays at the end of `kept`,
 * so it can complete another escape there, such as `%2525` to `%25` to
 * `%`.
 */
function hasForbiddenPercentEscape(text: string): boolean {
    const kept: number[] = [];
    for (let index = 0; index < text.length; index += 1) {
        kept.push(text.charCodeAt(index));
        while (endsWithPercentEscape(kept)) {
            const low = hexDigit(kept.pop()!);
            const value = (hexDigit(kept.pop()!) << 4) | low;
            if (value === 46 || value === 47 || value === 92) return true;

            kept[kept.length - 1] = value;
        }
    }

    return false;
}

/** Whether the last three codes are `%` and two hexadecimal digits. */
function endsWithPercentEscape(codes: number[]): boolean {
    const length = codes.length;

    return (
        length >= 3 &&
        codes[length - 3] === 37 &&
        isHexDigit(codes[length - 2]!) &&
        isHexDigit(codes[length - 1]!)
    );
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

/** The value of one hexadecimal digit. */
function hexDigit(code: number): number {
    if (code >= 48 && code <= 57) return code - 48;
    if (code >= 65 && code <= 70) return code - 55;

    return code - 87;
}
