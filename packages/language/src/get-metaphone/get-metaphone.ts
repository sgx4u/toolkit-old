import { readPhoneticLetters } from "../utils/phonetic.util.js";

/**
 * Returns the original Metaphone code of an English word.
 *
 * The rules follow Lawrence Philips' 1990 published summary. Adjacent
 * duplicate letters are dropped, except `C`; a doubled `G` is read as `GG`
 * first, so it is `K`. A leading `KN`, `GN`, `PN`,
 * `AE`, or `WR` drops the first letter. `B` is dropped after a final `M`.
 * `C` becomes `X` before `IA` or `H`, except `SCH`, which becomes `K`.
 * Otherwise `C` is dropped in `SCI`, `SCE` and `SCY`, becomes `S` before
 * `I`, `E`, or `Y`, and `K` in other cases. `D` becomes `J` before `GE`, `GY`, or `GI`, and `T` otherwise.
 * `G` is dropped before `H` when that `H` is not at the end and is not
 * before a vowel, before a final `N`, and before a final `NED`. `G`
 * becomes `J` before `I`, `E`, or `Y` unless the pair is `GG`, and `K`
 * otherwise. `H` is dropped
 * after a vowel when it is not before a vowel. `CK` becomes `K`, `PH`
 * becomes `F`, `Q` becomes `K`, and `V` becomes `F`. `S` becomes `X`
 * before `H`, `IO`, or `IA`. `T` becomes `X` before `IA` or `IO`, `TH`
 * becomes `0`, and `T` is dropped before `CH`. A leading `WH` becomes
 * `W`. `W` and `Y` are dropped when they are not before a vowel. A
 * leading `X` becomes `S`; any other `X` becomes `KS`. `Z` becomes `S`.
 * Vowels are dropped except at the start. Accents are removed first.
 * Other characters that are not ASCII letters are ignored. Text with
 * nothing to encode returns `undefined`. Nothing throws and the input is
 * not mutated.
 *
 * @example
 * getMetaphone("Smith") // "SM0"
 * getMetaphone("Robert") // "RBRT"
 * getMetaphone("Knight") // "NT"
 * getMetaphone("science") // "SNS"
 * getMetaphone("") // undefined
 * @see {@link getSoundex} Encodes an English name as a four-character code.
 * @see {@link getDoubleMetaphone} Returns two codes, for a second pronunciation.
 * @see {@link soundsAlike} Reports whether two words share a phonetic code.
 */
export function getMetaphone(text: string): string | undefined {
    const prepared = dropLeadingPair(
        dropAdjacentDuplicates(readPhoneticLetters(text)),
    );
    if (prepared.length === 0) return undefined;

    const code = encodeMetaphone(prepared);
    return code.length === 0 ? undefined : code;
}

/**
 * Drops the first letter of a leading `KN`, `GN`, `PN`, `AE`, or `WR`.
 * The array is not changed.
 */
function dropLeadingPair(letters: readonly string[]): string[] {
    const first = letters[0] ?? "";
    const second = letters[1] ?? "";
    const pair = `${first}${second}`;
    if (
        pair === "KN" ||
        pair === "GN" ||
        pair === "PN" ||
        pair === "AE" ||
        pair === "WR"
    ) {
        return letters.slice(1);
    }

    return [...letters];
}

/**
 * Drops adjacent duplicate letters, keeping every letter of `CC` and `GG`,
 * because the `G` rules need to see the raw pair. The array is not changed.
 */
function dropAdjacentDuplicates(letters: readonly string[]): string[] {
    const kept: string[] = [];
    for (const letter of letters) {
        const previous = kept[kept.length - 1];
        if (letter === previous && letter !== "C" && letter !== "G") {
            continue;
        }

        kept.push(letter);
    }

    return kept;
}

/** Encodes prepared Metaphone letters. The code may be empty. */
function encodeMetaphone(letters: readonly string[]): string {
    let code = "";
    let index = 0;
    while (index < letters.length) {
        const letter = letters[index] as string;
        const next = letters[index + 1] ?? "";
        const afterNext = letters[index + 2] ?? "";
        const previous = letters[index - 1] ?? "";
        if (letter === "G" && previous === "G") {
            index += 1;
            continue;
        }

        const step = encodeLetter({
            letter,
            next,
            afterNext,
            previous,
            isStart: index === 0,
            isBeforeFinalNed:
                letters.length - index === 4 &&
                next === "N" &&
                afterNext === "E" &&
                letters[index + 3] === "D",
        });
        code += step.text;
        index += step.advance;
    }

    return code;
}

/** How one letter contributes to the code. */
type EncodedLetterType = {
    /** Text to append. It may be empty when the letter is dropped. */
    text: string;
    /** How many source letters this step consumes. */
    advance: number;
};

/** Encodes one Metaphone letter. */
function encodeLetter({
    letter,
    next,
    afterNext,
    previous,
    isStart,
    isBeforeFinalNed,
}: {
    letter: string;
    next: string;
    afterNext: string;
    previous: string;
    isStart: boolean;
    isBeforeFinalNed: boolean;
}): EncodedLetterType {
    const pair = `${next}${afterNext}`;
    switch (letter) {
        case "A":
        case "E":
        case "I":
        case "O":
        case "U":
            return { text: isStart ? letter : "", advance: 1 };
        case "B":
            return {
                text: next.length === 0 && previous === "M" ? "" : "B",
                advance: 1,
            };
        case "C":
            return encodeC({ next, previous, pair });
        case "D":
            if (pair === "GE" || pair === "GY" || pair === "GI") {
                return { text: "J", advance: 2 };
            }

            return { text: "T", advance: 1 };
        case "G":
            return encodeG({
                next,
                afterNext,
                atFinalN: lettersEnd({ next, afterNext }),
                isBeforeFinalNed,
            });
        case "H":
            if (
                (previous !== "" && "CGPST".includes(previous)) ||
                (isVowel(previous) && !isVowel(next))
            ) {
                return { text: "", advance: 1 };
            }

            return { text: "H", advance: 1 };
        case "P":
            return next === "H"
                ? { text: "F", advance: 2 }
                : { text: "P", advance: 1 };
        case "Q":
            return { text: "K", advance: 1 };
        case "S":
            if (next === "H" || pair === "IO" || pair === "IA") {
                return { text: "X", advance: next === "H" ? 2 : 1 };
            }

            return { text: "S", advance: 1 };
        case "T":
            return encodeT({ next, afterNext, pair });
        case "V":
            return { text: "F", advance: 1 };
        case "W":
            return encodeW({ next, isStart });
        case "X":
            return { text: isStart ? "S" : "KS", advance: 1 };
        case "Y":
            return isVowel(next)
                ? { text: "Y", advance: 1 }
                : { text: "", advance: 1 };
        case "Z":
            return { text: "S", advance: 1 };
        default:
            return { text: letter, advance: 1 };
    }
}

/** Encodes `C`. */
function encodeC({
    next,
    previous,
    pair,
}: {
    next: string;
    previous: string;
    pair: string;
}): EncodedLetterType {
    if (next === "K") return { text: "K", advance: 2 };
    if (previous === "S" && next === "H") return { text: "K", advance: 2 };
    if (next === "H" || pair === "IA") {
        return { text: "X", advance: next === "H" ? 2 : 1 };
    }

    if (next === "I" || next === "E" || next === "Y") {
        // The `S` before it already gives the sound, as in `scene`.
        return { text: previous === "S" ? "" : "S", advance: 1 };
    }

    return { text: "K", advance: 1 };
}

/** Encodes `G`. */
function encodeG({
    next,
    afterNext,
    atFinalN,
    isBeforeFinalNed,
}: {
    next: string;
    afterNext: string;
    atFinalN: boolean;
    isBeforeFinalNed: boolean;
}): EncodedLetterType {
    if (next === "H" && afterNext.length > 0 && !isVowel(afterNext)) {
        return { text: "", advance: 1 };
    }

    if (atFinalN || isBeforeFinalNed) return { text: "", advance: 1 };

    const soft = next === "I" || next === "E" || next === "Y";
    return { text: soft ? "J" : "K", advance: 1 };
}

/** Whether `N` is the last letter. */
function lettersEnd({
    next,
    afterNext,
}: {
    next: string;
    afterNext: string;
}): boolean {
    return next === "N" && afterNext.length === 0;
}

/** Encodes `T`. */
function encodeT({
    next,
    afterNext,
    pair,
}: {
    next: string;
    afterNext: string;
    pair: string;
}): EncodedLetterType {
    if (next === "C" && afterNext === "H") return { text: "", advance: 1 };
    if (pair === "IA" || pair === "IO") return { text: "X", advance: 1 };
    if (next === "H") return { text: "0", advance: 2 };

    return { text: "T", advance: 1 };
}

/** Encodes `W`. */
function encodeW({
    next,
    isStart,
}: {
    next: string;
    isStart: boolean;
}): EncodedLetterType {
    if (isStart && next === "H") return { text: "W", advance: 2 };
    if (!isVowel(next)) return { text: "", advance: 1 };

    return { text: "W", advance: 1 };
}

/** Whether `letter` is `A`, `E`, `I`, `O` or `U`. */
function isVowel(letter: string): boolean {
    return (
        letter === "A" ||
        letter === "E" ||
        letter === "I" ||
        letter === "O" ||
        letter === "U"
    );
}
