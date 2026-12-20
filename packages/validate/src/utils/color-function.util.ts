/** The pieces inside a CSS color function. */
export type ColorFunctionPartsType = {
    /** The three channel texts. */
    channels: readonly [string, string, string];
    /** The alpha text, when the function included one. */
    alpha: string | undefined;
};

/**
 * Splits a CSS color function into channels and an optional alpha.
 *
 * Comma syntax and slash syntax cannot be mixed. Surrounding CSS
 * whitespace is ignored. A no-break space is rejected.
 *
 * @example
 * readColorFunction("rgb(1, 2, 3)", ["rgb", "rgba"])?.channels
 * // ["1", "2", "3"]
 */
export function readColorFunction(
    text: string,
    names: readonly string[],
): ColorFunctionPartsType | undefined {
    if (hasNonCssWhitespace(text)) return undefined;

    const trimmed = text.trim();
    const open = trimmed.indexOf("(");
    if (open <= 0 || !trimmed.endsWith(")")) return undefined;

    const name = trimmed.slice(0, open).toLowerCase();
    if (!isAsciiLetters(name) || !names.includes(name)) return undefined;

    const body = trimmed.slice(open + 1, -1).trim();
    if (body.length === 0) return undefined;
    if (body.includes(",")) return readCommaChannels(body);

    return readSpaceChannels(body);
}

/** Whether `alpha` is a number from 0 through 1 or a percentage. */
export function isAlphaComponent(alpha: string): boolean {
    if (alpha.endsWith("%")) return isPercentage(alpha);

    const amount = readDecimal(alpha);
    return amount !== undefined && amount >= 0 && amount <= 1;
}

/** Whether `text` is a percentage from 0% through 100%. */
export function isPercentage(text: string): boolean {
    if (!text.endsWith("%")) return false;

    const amount = readDecimal(text.slice(0, -1));
    return amount !== undefined && amount >= 0 && amount <= 100;
}

/**
 * Parses a plain decimal, with an optional sign and fraction.
 *
 * The digits before the point may be left out, as CSS allows.
 *
 * @example
 * readDecimal(".5") // 0.5
 * readDecimal("5.") // undefined
 */
export function readDecimal(text: string): number | undefined {
    if (!isPlainDecimal(text)) return undefined;

    const amount = Number(text);
    return Number.isFinite(amount) ? amount : undefined;
}

/**
 * Drops an optional CSS hue unit from the end of `hue`.
 *
 * @example
 * stripHueUnit("1.5turn") // "1.5"
 */
export function stripHueUnit(hue: string): string {
    const lower = hue.toLowerCase();
    if (lower.endsWith("grad") || lower.endsWith("turn")) {
        return hue.slice(0, -4);
    }
    if (lower.endsWith("deg") || lower.endsWith("rad")) {
        return hue.slice(0, -3);
    }

    return hue;
}

/** Reads three or four comma-separated channels. */
function readCommaChannels(body: string): ColorFunctionPartsType | undefined {
    if (body.includes("/")) return undefined;

    const pieces = body.split(",").map((piece) => piece.trim());
    if (
        (pieces.length !== 3 && pieces.length !== 4) ||
        pieces.some((piece) => piece.length === 0 || hasCssWhitespace(piece))
    ) {
        return undefined;
    }

    return {
        channels: [
            pieces[0] as string,
            pieces[1] as string,
            pieces[2] as string,
        ],
        alpha: pieces[3],
    };
}

/** Reads three space-separated channels and an optional slash alpha. */
function readSpaceChannels(body: string): ColorFunctionPartsType | undefined {
    const slash = body.indexOf("/");
    if (slash !== body.lastIndexOf("/")) return undefined;

    const channelText = slash === -1 ? body : body.slice(0, slash);
    const channels = splitCssWhitespace(channelText.trim());
    if (channels.length !== 3) return undefined;

    const threeChannels: ColorFunctionPartsType["channels"] = [
        channels[0] as string,
        channels[1] as string,
        channels[2] as string,
    ];
    if (slash === -1) {
        return { channels: threeChannels, alpha: undefined };
    }

    const alpha = body.slice(slash + 1).trim();
    if (alpha.length === 0 || hasCssWhitespace(alpha)) return undefined;

    return { channels: threeChannels, alpha };
}

/** Whether `text` holds a character that is not CSS whitespace and not graphic. */
function hasNonCssWhitespace(text: string): boolean {
    for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        if (isJsWhitespace(code) && !isCssWhitespace(code)) return true;
    }

    return false;
}

/** Whether `text` holds CSS whitespace. */
function hasCssWhitespace(text: string): boolean {
    for (let index = 0; index < text.length; index += 1) {
        if (isCssWhitespace(text.charCodeAt(index))) return true;
    }

    return false;
}

/** Splits `text` on CSS whitespace, dropping empty pieces. */
function splitCssWhitespace(text: string): string[] {
    const parts: string[] = [];
    let current = "";

    for (let index = 0; index < text.length; index += 1) {
        if (isCssWhitespace(text.charCodeAt(index))) {
            if (current.length > 0) {
                parts.push(current);
                current = "";
            }
        } else {
            current += text.charAt(index);
        }
    }
    parts.push(current);

    return parts;
}

/** Whether every character is an ASCII letter. */
function isAsciiLetters(text: string): boolean {
    for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        const letter =
            (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
        if (!letter) return false;
    }

    return true;
}

/** Whether `text` is a CSS plain decimal. */
function isPlainDecimal(text: string): boolean {
    if (text.length === 0) return false;

    let index = 0;
    const first = text.charAt(0);
    if (first === "+" || first === "-") index = 1;
    if (index >= text.length) return false;

    if (text.charAt(index) === ".") {
        return hasOnlyDigits(text, index + 1);
    }

    const afterInteger = skipDigits(text, index);
    if (afterInteger === index) return false;
    if (afterInteger === text.length) return true;
    if (text.charAt(afterInteger) !== ".") return false;

    return hasOnlyDigits(text, afterInteger + 1);
}

/** Whether `text` from `start` is one or more digits and nothing else. */
function hasOnlyDigits(text: string, start: number): boolean {
    return start < text.length && skipDigits(text, start) === text.length;
}

/** The index after the digits that start at `start`. */
function skipDigits(text: string, start: number): number {
    let index = start;
    while (index < text.length) {
        const code = text.charCodeAt(index);
        if (code < 48 || code > 57) break;
        index += 1;
    }

    return index;
}

/** CSS whitespace: space, tab, LF, FF, CR. */
function isCssWhitespace(code: number): boolean {
    return (
        code === 32 || code === 9 || code === 10 || code === 12 || code === 13
    );
}

/** Whitespace that JavaScript `\s` matches. */
function isJsWhitespace(code: number): boolean {
    return (
        isCssWhitespace(code) ||
        code === 11 ||
        code === 0xa0 ||
        code === 0x1680 ||
        (code >= 0x2000 && code <= 0x200a) ||
        code === 0x2028 ||
        code === 0x2029 ||
        code === 0x202f ||
        code === 0x205f ||
        code === 0x3000 ||
        code === 0xfeff
    );
}
