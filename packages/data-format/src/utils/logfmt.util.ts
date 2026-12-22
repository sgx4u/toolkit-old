/**
 * Shared logfmt parse and write helpers for {@link parseLogfmt} and
 * {@link formatLogfmt}.
 */

/** Whether `character` separates logfmt fields. */
export function isLogfmtSpace(character: string): boolean {
    return character === " " || character === "\t";
}

/**
 * Whether `key` can be written so {@link parseLogfmt} reads it back.
 * An empty key, or one that holds a space, `=` or `"`, is left out.
 */
export function isLogfmtKey(key: string): boolean {
    if (key.length === 0) return false;
    for (let index = 0; index < key.length; index += 1) {
        const character = key.charAt(index);
        if (
            isLogfmtSpace(character) ||
            character === "=" ||
            character === '"' ||
            character === "\n" ||
            character === "\r"
        ) {
            return false;
        }
    }

    return true;
}

/** Whether `value` must be quoted in a logfmt line. */
export function needsLogfmtQuotes(value: string): boolean {
    if (value.length === 0) return true;
    for (let index = 0; index < value.length; index += 1) {
        const code = value.charCodeAt(index);
        if (
            code <= 0x1f ||
            code === 0x7f ||
            value.charAt(index) === " " ||
            value.charAt(index) === "=" ||
            value.charAt(index) === '"' ||
            value.charAt(index) === "\\"
        ) {
            return true;
        }
    }

    return false;
}

/** Writes `value` as a logfmt field value, quoting and escaping as needed. */
export function formatLogfmtValue(value: string): string {
    if (!needsLogfmtQuotes(value)) return value;

    let escaped = '"';
    for (let index = 0; index < value.length; index += 1) {
        const character = value.charAt(index);
        if (character === "\\") escaped += "\\\\";
        else if (character === '"') escaped += '\\"';
        else if (character === "\n") escaped += "\\n";
        else if (character === "\t") escaped += "\\t";
        else if (character === "\r") escaped += "\\r";
        else escaped += character;
    }

    return `${escaped}"`;
}

/**
 * Reads a quoted logfmt value that starts at `start` (the opening quote).
 * Unknown escapes keep the character after the backslash, matching
 * `logfmt.parse`. `\n`, `\t` and `\r` are decoded, which `logfmt.parse`
 * does not do and go-logfmt does.
 */
export function readLogfmtQuoted(
    line: string,
    start: number,
): { value: string; next: number } {
    let value = "";
    let index = start + 1;
    while (index < line.length) {
        const character = line.charAt(index);
        if (character === '"') return { value, next: index + 1 };
        if (character === "\\" && index + 1 < line.length) {
            const escaped = line.charAt(index + 1);
            if (escaped === "n") value += "\n";
            else if (escaped === "t") value += "\t";
            else if (escaped === "r") value += "\r";
            else value += escaped;
            index += 2;
            continue;
        }
        value += character;
        index += 1;
    }

    return { value, next: line.length };
}
