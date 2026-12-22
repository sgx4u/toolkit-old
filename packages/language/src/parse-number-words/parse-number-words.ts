import {
    indianScales,
    internationalScales,
    ones,
    tens,
} from "../data/number-words.data.js";
import { toOrdinalWord } from "../utils/number-words.util.js";

type TokenType = { kind: "unit" | "hundred" | "scale"; value: number };

/** Every cardinal and ordinal word with what it counts. */
const vocabulary: ReadonlyMap<string, TokenType> =
    /* @__PURE__ */ createVocabulary();

/**
 * Reads a number written in English words.
 *
 * It takes cardinals and ordinals, `and`, hyphens, `lakh` and `crore`, a
 * leading `minus` and decimals after `point`, in any letter case. Any other
 * text, words that do not form one number such as `"one two"`, and a whole
 * number past the safe integer range give `undefined`. Nothing throws.
 *
 * @example
 * parseNumberWords("one hundred and twenty-three") // 123
 * parseNumberWords("Twenty First") // 21
 * parseNumberWords("two lakh fifty thousand") // 250000
 * parseNumberWords("minus one point five") // -1.5
 * parseNumberWords("one two") // undefined
 * @see {@link spellNumber} Writes a number in words.
 */
export function parseNumberWords(text: string): number | undefined {
    const words = text
        .toLowerCase()
        .split(/[\s-]+/)
        .filter((word) => word !== "");
    const sign = words[0] === "minus" ? -1 : 1;
    if (sign === -1) words.shift();
    if (words[0] === "and" || words.at(-1) === "and") return undefined;

    const point = words.indexOf("point");
    // An ordinal has no decimals.
    if (point !== -1 && words.some(isOrdinal)) return undefined;
    const whole =
        point === 0
            ? 0
            : readWhole(
                  words
                      .slice(0, point === -1 ? words.length : point)
                      .filter((word) => word !== "and"),
              );
    if (whole === undefined) return undefined;
    if (point === -1) return sign * whole || 0;

    const digits = words.slice(point + 1).map((word) => ones.indexOf(word));
    if (digits.length === 0 || digits.some((digit) => digit < 0 || digit > 9)) {
        return undefined;
    }

    return sign * Number(`${whole}.${digits.join("")}`) || 0;
}

/** Builds the map from each number word to what it counts. */
function createVocabulary(): Map<string, TokenType> {
    const map = new Map<string, TokenType>();
    /** Adds a cardinal word and its ordinal. */
    const add = (word: string, token: TokenType): void => {
        map.set(word, token);
        map.set(toOrdinalWord(word), token);
    };
    ones.forEach((word, value) => add(word, { kind: "unit", value }));
    tens.forEach((word, index) => {
        if (word !== "") add(word, { kind: "unit", value: index * 10 });
    });
    add("hundred", { kind: "hundred", value: 100 });
    for (const [word, size] of [...internationalScales, ...indianScales]) {
        add(word, { kind: "scale", value: Number(size) });
    }

    return map;
}

/** Reads the words of a whole number; only the last one may be an ordinal. */
function readWhole(words: readonly string[]): number | undefined {
    if (words.length === 0) return undefined;

    // Finished scale groups, largest first, such as 2 lakh then 5 thousand.
    const groups: Array<{ scale: number; value: number }> = [];
    let current = 0;
    // The next unit must be below this: 100 at first, 10 after "twenty".
    let unitLimit = 100;
    for (const [index, word] of words.entries()) {
        const token = vocabulary.get(word);
        if (token === undefined) return undefined;
        if (index < words.length - 1 && isOrdinal(word)) return undefined;

        if (token.kind === "unit") {
            const isExtraZero = token.value === 0 && words.length > 1;
            if (token.value >= unitLimit || isExtraZero) return undefined;
            current += token.value;
            unitLimit = token.value < 20 ? 0 : 10;
        } else if (token.kind === "hundred") {
            if (current >= 100) return undefined;
            current = (current || 1) * 100;
            unitLimit = 100;
        } else {
            let count = current;
            while ((groups.at(-1)?.scale ?? Infinity) < token.value) {
                count += groups.pop()!.value;
            }
            const previous = groups.at(-1)?.scale;
            const isRepeated =
                previous !== undefined &&
                (previous === token.value || count === 0);
            if (isRepeated) return undefined;
            groups.push({
                scale: token.value,
                value: (count || 1) * token.value,
            });
            current = 0;
            unitLimit = 100;
        }
    }

    const total = groups.reduce((sum, group) => sum + group.value, current);
    return Number.isSafeInteger(total) ? total : undefined;
}

/** Whether `word` is an ordinal, such as `first` or `hundredth`. */
function isOrdinal(word: string): boolean {
    // Every other ordinal ends in "th", and no cardinal does.
    return /(?:th|first|second|third)$/.test(word);
}
