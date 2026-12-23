import { splitIntoUnits } from "../utils/units.util.js";
import type { FormatWithPatternArgumentsType } from "./format-with-pattern.type.js";

const digitExpression = /^\p{Nd}/u;
const slotExpressions: ReadonlyMap<string, RegExp> = new Map([
    ["#", /^\p{Nd}/u],
    ["A", /^\p{L}/u],
    ["*", /^[\p{L}\p{Nd}]/u],
]);

/** One place of a pattern: a slot to fill, or a character to write. */
type PatternPlaceType = { slot: RegExp | undefined; literal: string };

/**
 * Puts text into a shape such as `###-##-####`, also while it is typed.
 *
 * `#` takes a digit, `A` a letter and `*` either; `\` makes the next
 * character a literal one. Characters that do not fit the next slot are
 * skipped, and those past the last slot are dropped. Short text is formatted
 * as far as it goes, and a literal is written once something follows it, or
 * when every slot is filled. A character of the text that is the literal at
 * that place counts as that literal, so formatting a result again changes
 * nothing, unless the pattern has a line break.
 *
 * A digit of the pattern takes a digit of the text only when the text also
 * has what stands before it, such as the `+` of `+91`, or has more digits
 * than the pattern has slots. So a number typed without its country code
 * keeps all its digits. Text that fills no slot gives `""`. Case is kept.
 * Nothing throws and no input is mutated.
 *
 * @example
 * formatWithPattern({ text: "123456789", pattern: "###-##-####" }) // "123-45-6789"
 * formatWithPattern({ text: "1234", pattern: "###-##-####" }) // "123-4"
 * formatWithPattern({ text: "5551234567", pattern: "+1 (###) ###-####" }) // "+1 (555) 123-4567"
 * formatWithPattern({ text: "9876543210", pattern: "+91 #####-#####" }) // "+91 98765-43210"
 * formatWithPattern({ text: "ab12cd", pattern: "AA-##" }) // "ab-12"
 * @see {@link formatCreditCardNumber} Groups a card number.
 * @see {@link formatIban} Groups an IBAN.
 */
export function formatWithPattern({
    text,
    pattern,
}: FormatWithPatternArgumentsType): string {
    const characters = splitIntoUnits(text);
    const places = readPattern(pattern);
    const hasSpareDigits = countDigits(characters) > countDigitSlots(places);
    // Whether the text has what stands before the place being read.
    let hasPrevious = startsWithLead(text, places);
    let result = "";
    let literals = "";
    let index = 0;
    for (const { slot, literal } of places) {
        if (slot === undefined) {
            literals += literal;
            const isDigit = digitExpression.test(literal);
            const isTaken =
                characters[index] === literal &&
                (!isDigit || hasPrevious || hasSpareDigits);
            if (isTaken) index += 1;
            hasPrevious = isTaken;
            continue;
        }

        while (index < characters.length && !slot.test(characters[index]!)) {
            index += 1;
        }
        if (index === characters.length) return result;

        result += literals + characters[index]!;
        literals = "";
        index += 1;
        hasPrevious = true;
    }

    return result.length === 0 ? "" : result + literals;
}

/** How many of the characters are digits. */
function countDigits(characters: readonly string[]): number {
    return characters.filter((character) => digitExpression.test(character))
        .length;
}

/** How many slots of the pattern can take a digit. */
function countDigitSlots(places: readonly PatternPlaceType[]): number {
    return places.filter((place) => place.slot?.test("0")).length;
}

/**
 * Whether digits at the start of the pattern are the ones at the start of the
 * text: the text also has the first other character after them. A pattern
 * that goes straight from those digits to a slot has nothing to compare.
 */
function startsWithLead(
    text: string,
    places: readonly PatternPlaceType[],
): boolean {
    let lead = "";
    for (const { slot, literal } of places) {
        if (slot !== undefined) return true;
        lead += literal;
        if (!digitExpression.test(literal)) break;
    }

    return text.startsWith(lead);
}

/** The places of a pattern, in order. */
function readPattern(pattern: string): PatternPlaceType[] {
    const places: PatternPlaceType[] = [];
    let isEscaped = false;
    for (const character of splitIntoUnits(pattern)) {
        if (!isEscaped && character === "\\") {
            isEscaped = true;
            continue;
        }

        const slot = isEscaped ? undefined : slotExpressions.get(character);
        places.push({ slot, literal: character });
        isEscaped = false;
    }
    if (isEscaped) places.push({ slot: undefined, literal: "\\" });

    return places;
}
