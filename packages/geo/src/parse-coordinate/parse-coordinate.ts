import type { CoordinateType } from "../types/geo.type.js";

/** One piece of coordinate text. */
type TokenType =
    | { kind: "number"; text: string }
    | { kind: "letter" | "mark" | "separator"; text: string };

/** Degrees, and minutes and seconds when written, with a hemisphere. */
type PartType = {
    numbers: string[];
    letter: string | undefined;
};

/** Pieces the text may hold: space, letter, number, unit mark or separator. */
const tokenPattern = /\s+|([NSEW])|([+-]?\d+(?:\.\d+)?)|([°'"])|([,;])/y;

/** The longest text read. A coordinate is far shorter. */
const longestText = 100;

/**
 * Reads a coordinate typed or pasted as text, in decimal degrees or in
 * degrees, minutes and seconds.
 *
 * The latitude comes first, unless hemisphere letters (`N`, `S`, `E`, `W`, of
 * either case, before or after each value) say otherwise. The two values are
 * separated by a comma, a semicolon or a space. Degrees, minutes and seconds
 * may be marked with `°`, `′` or `'`, and `″` or `"`. Text with no comma,
 * semicolon, letter or degree sign must be exactly two numbers. A decimal
 * comma is not read. Text that is not a coordinate, is out of range or is over
 * 100 characters long gives `undefined`.
 *
 * @example
 * parseCoordinate("48.8584, 2.2945") // { latitude: 48.8584, longitude: 2.2945 }
 * parseCoordinate("33°52′S 151°12′E") // { latitude: -33.86666666666667, longitude: 151.2 }
 * parseCoordinate("Sydney") // undefined
 * @see {@link formatCoordinate} Writes a coordinate as text.
 */
export function parseCoordinate(text: string): CoordinateType | undefined {
    const tokens = readTokens(text);
    if (!tokens) return undefined;
    const parts = splitParts(tokens);
    if (!parts) return undefined;
    const [first, second] = parts;
    const isSwapped = first.letter === "E" || first.letter === "W";
    const latitudePart = isSwapped ? second : first;
    const longitudePart = isSwapped ? first : second;
    const latitude = readValue(latitudePart, "NS");
    const longitude = readValue(longitudePart, "EW");
    if (latitude === undefined || longitude === undefined) return undefined;
    if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return undefined;

    return { latitude, longitude };
}

/** Cuts the text into pieces, or `undefined` for anything unknown. */
function readTokens(text: string): TokenType[] | undefined {
    if (text.length > longestText) return undefined;
    const source = text
        .trim()
        .toUpperCase()
        .replace(/[′’]/g, "'")
        .replace(/[″”]|''/g, '"')
        .replace(/º/g, "°")
        .replace(/−/g, "-");
    const tokens: TokenType[] = [];
    let isAfterNumber = false;
    tokenPattern.lastIndex = 0;
    while (tokenPattern.lastIndex < source.length) {
        const match = tokenPattern.exec(source);
        if (!match) return undefined;
        const [, letter, number, mark, separator] = match;
        // "1-2" is not two numbers.
        if (number !== undefined && isAfterNumber) return undefined;
        isAfterNumber = number !== undefined;
        if (letter) tokens.push({ kind: "letter", text: letter });
        if (number) tokens.push({ kind: "number", text: number });
        if (mark) tokens.push({ kind: "mark", text: mark });
        if (separator) tokens.push({ kind: "separator", text: separator });
    }

    return tokens;
}

/** Splits the pieces into the two values of a coordinate. */
function splitParts(tokens: TokenType[]): [PartType, PartType] | undefined {
    const letters = tokens.flatMap((token, index) =>
        token.kind === "letter" ? [index] : [],
    );
    let cut: number;
    const separator = tokens.findIndex((token) => token.kind === "separator");
    if (letters.length === 2) {
        // A letter comes before its value or after it, both times the same way.
        cut = letters[0] === 0 ? letters[1]! : letters[0]! + 1;
        if (separator !== -1) {
            if (separator !== (letters[0] === 0 ? cut - 1 : cut)) {
                return undefined;
            }
            cut = separator;
        }
    } else if (letters.length === 0) {
        const degrees = tokens.flatMap((token, index) =>
            token.text === "°" ? [index] : [],
        );
        cut = separator;
        if (separator === -1) {
            if (degrees.length === 2) cut = degrees[1]! - 1;
            else if (tokens.length === 2) cut = 1;
            else return undefined;
        }
    } else {
        return undefined;
    }
    const first = readPart(tokens.slice(0, cut));
    const second = readPart(
        tokens.slice(tokens[cut]?.kind === "separator" ? cut + 1 : cut),
    );
    if (!first || !second) return undefined;
    if ((first.letter === undefined) !== (second.letter === undefined)) {
        return undefined;
    }

    return [first, second];
}

/** Reads the numbers, marks and letter of one value. */
function readPart(tokens: TokenType[]): PartType | undefined {
    const numbers: string[] = [];
    let letter: string | undefined;
    for (const [index, token] of tokens.entries()) {
        if (token.kind === "number") {
            numbers.push(token.text);
        } else if (token.kind === "letter") {
            if (index !== 0 && index !== tokens.length - 1) return undefined;
            letter = token.text;
        } else {
            // Each mark follows its own number: degrees, minutes, seconds.
            const place = ["°", "'", '"'].indexOf(token.text);
            if (place !== numbers.length - 1) return undefined;
            if (tokens[index - 1]?.kind !== "number") return undefined;
        }
    }

    return numbers.length >= 1 && numbers.length <= 3
        ? { numbers, letter }
        : undefined;
}

/** The signed degrees of one value, with `hemispheres` as its two letters. */
function readValue(
    { numbers, letter }: PartType,
    hemispheres: "NS" | "EW",
): number | undefined {
    if (letter !== undefined && !hemispheres.includes(letter)) return undefined;
    const [degrees = "", ...smaller] = numbers;
    if (letter !== undefined && /^[+-]/.test(degrees)) return undefined;
    let value = Math.abs(Number(degrees));
    for (const [index, text] of smaller.entries()) {
        const amount = Number(text);
        if (/^[+-]/.test(text) || amount >= 60) return undefined;
        value += amount / 60 ** (index + 1);
    }
    // Only the last number may have decimals.
    if (numbers.slice(0, -1).some((text) => text.includes("."))) {
        return undefined;
    }
    const isNegative = degrees.startsWith("-") || letter === hemispheres[1];

    return isNegative ? 0 - value : value;
}
