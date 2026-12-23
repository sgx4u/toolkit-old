/**
 * Reports whether a text holds a control character other than tab, which
 * `fetch` refuses in a header value.
 *
 * @example
 * hasControlCharacter("a\u0001b") // true
 * hasControlCharacter("a\tb") // false
 */
export function hasControlCharacter(text: string): boolean {
    return Array.from(text).some(
        (mark) => (mark < " " && mark !== "\t") || mark === "\u007f",
    );
}
