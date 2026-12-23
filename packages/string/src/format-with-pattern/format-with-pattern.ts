import { splitIntoUnits } from "../utils/units.util.js";
import type { FormatWithPatternArgumentsType } from "./format-with-pattern.type.js";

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
 * nothing. Text that fills no slot gives `""`. Case is kept. Nothing throws
 * and no input is mutated.
 *
 * @example
 * formatWithPattern({ text: "123456789", pattern: "###-##-####" }) // "123-45-6789"
 * formatWithPattern({ text: "1234", pattern: "###-##-####" }) // "123-4"
 * formatWithPattern({ text: "5551234567", pattern: "+1 (###) ###-####" }) // "+1 (555) 123-4567"
 * formatWithPattern({ text: "ab12cd", pattern: "AA-##" }) // "ab-12"
 * @see {@link formatCreditCardNumber} Groups a card number.
 * @see {@link formatIban} Groups an IBAN.
 */
export function formatWithPattern({
    text,
    pattern,
}: FormatWithPatternArgumentsType): string {
    const characters = splitIntoUnits(text);
    let result = "";
    let literals = "";
    let index = 0;
    for (const { slot, literal } of readPattern(pattern)) {
        if (slot === undefined) {
            literals += literal;
            if (characters[index] === literal) index += 1;
            continue;
        }

        while (index < characters.length && !slot.test(characters[index]!)) {
            index += 1;
        }
        if (index === characters.length) return result;

        result += literals + characters[index]!;
        literals = "";
        index += 1;
    }

    return result.length === 0 ? "" : result + literals;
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
