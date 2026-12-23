/** Writes the ASCII letters of `text` in upper case and leaves the rest. */
export function toAsciiUpperCase(text: string): string {
    return text.replace(/[a-z]+/g, (letters) => letters.toUpperCase());
}
