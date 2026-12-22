const namedCharacters: ReadonlyMap<string, string> = new Map([
    ["amp", "&"],
    ["lt", "<"],
    ["gt", ">"],
    ["quot", '"'],
]);

const maximumReferenceLength = 32;

/**
 * Reverses {@link escapeHtml} and decodes numeric character references.
 *
 * `&amp;`, `&lt;`, `&gt;`, `&quot;` and `&#39;` become the original
 * characters. Decimal references such as `&#65;` and hexadecimal
 * references such as `&#x41;` become that code point when it is a scalar
 * value. Named entities other than those five are left unchanged. Invalid
 * numeric references, including surrogates and code points above
 * `U+10FFFF`, are left unchanged. A reference needs its semicolon.
 * Nothing throws and no input is mutated.
 *
 * @example
 * unescapeHtml("&amp;&lt;&gt;&quot;&#39;") // "&<>\"'"
 * unescapeHtml("&#65;") // "A"
 * unescapeHtml("&nbsp;") // "&nbsp;"
 * unescapeHtml("&amp") // "&amp"
 * @see {@link escapeHtml} Writes the five markup characters as references.
 * @see {@link unescapeHtmlEntities} Decodes the full HTML named set.
 */
export function unescapeHtml(text: string): string {
    let decoded = "";
    let index = 0;
    while (index < text.length) {
        const ampersand = text.indexOf("&", index);
        if (ampersand === -1) {
            decoded += text.slice(index);
            break;
        }

        decoded += text.slice(index, ampersand);
        const bodyStart = ampersand + 1;
        const bodyLength = text
            .slice(bodyStart, bodyStart + maximumReferenceLength + 1)
            .indexOf(";");
        const replacement =
            bodyLength < 1
                ? undefined
                : decodeReference(
                      text.slice(bodyStart, bodyStart + bodyLength),
                  );
        if (replacement === undefined) {
            decoded += "&";
            index = bodyStart;
            continue;
        }

        decoded += replacement;
        index = bodyStart + bodyLength + 1;
    }

    return decoded;
}

/** The decoded character, or `undefined` when the reference is not accepted. */
function decodeReference(body: string): string | undefined {
    const named = namedCharacters.get(body);
    if (named !== undefined) return named;
    if (body.startsWith("#")) return decodeNumericReference(body.slice(1));

    return undefined;
}

/** The character, or `undefined` when the number is not a scalar value. */
function decodeNumericReference(body: string): string | undefined {
    const hexadecimal = body[0] === "x" || body[0] === "X";
    const digits = hexadecimal ? body.slice(1) : body;
    if (digits.length === 0) return undefined;
    if (!isDigits(digits, hexadecimal)) return undefined;

    const codePoint = Number.parseInt(digits, hexadecimal ? 16 : 10);
    if (!isScalarValue(codePoint)) return undefined;

    return String.fromCodePoint(codePoint);
}

/** Whether every character is a digit of the chosen base. */
function isDigits(digits: string, hexadecimal: boolean): boolean {
    for (let index = 0; index < digits.length; index += 1) {
        const character = digits.charAt(index);
        if (character >= "0" && character <= "9") continue;
        if (
            hexadecimal &&
            ((character >= "a" && character <= "f") ||
                (character >= "A" && character <= "F"))
        ) {
            continue;
        }

        return false;
    }

    return true;
}

/** Whether `codePoint` can be encoded as a Unicode scalar value. */
function isScalarValue(codePoint: number): boolean {
    return (
        Number.isInteger(codePoint) &&
        codePoint >= 0 &&
        codePoint <= 0x10ffff &&
        (codePoint < 0xd800 || codePoint > 0xdfff)
    );
}
