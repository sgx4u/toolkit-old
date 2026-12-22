import type {
    HiddenCharacterKindType,
    HiddenCharacterType,
} from "../types/hidden-character.type.js";
import type { FindHiddenCharactersArgumentsType } from "./find-hidden-characters.type.js";

/**
 * The characters that may be hidden. The first group holds the flags of
 * England, Scotland and Wales, which are made of tag characters and are kept.
 */
const candidatePattern =
    /(\u{1F3F4}\u{E0067}\u{E0062}(?:\u{E0065}\u{E006E}\u{E0067}|\u{E0073}\u{E0063}\u{E0074}|\u{E0077}\u{E006C}\u{E0073})\u{E007F})|[\p{Default_Ignorable_Code_Point}\p{Cc}\u2800\uFFF9-\uFFFB]/gu;

/** A letter of a script that is written from right to left. */
const rightToLeftPattern =
    /(?=\p{L})[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Adlam}]/u;

/** A letter or mark of a script that uses joiners. */
const joiningPattern =
    /(?=[\p{L}\p{M}])[\p{scx=Arabic}\p{scx=Syriac}\p{scx=Nko}\p{scx=Adlam}\p{scx=Mongolian}\p{scx=Devanagari}\p{scx=Bengali}\p{scx=Gurmukhi}\p{scx=Gujarati}\p{scx=Oriya}\p{scx=Tamil}\p{scx=Telugu}\p{scx=Kannada}\p{scx=Malayalam}\p{scx=Sinhala}\p{scx=Myanmar}\p{scx=Khmer}]/u;

const characterNames: Record<number, string> = {
    0x00: "NULL",
    0x08: "BACKSPACE",
    0x1b: "ESCAPE",
    0x7f: "DELETE",
    0x85: "NEXT LINE",
    0xad: "SOFT HYPHEN",
    0x34f: "COMBINING GRAPHEME JOINER",
    0x61c: "ARABIC LETTER MARK",
    0x115f: "HANGUL CHOSEONG FILLER",
    0x1160: "HANGUL JUNGSEONG FILLER",
    0x180e: "MONGOLIAN VOWEL SEPARATOR",
    0x200b: "ZERO WIDTH SPACE",
    0x200c: "ZERO WIDTH NON-JOINER",
    0x200d: "ZERO WIDTH JOINER",
    0x200e: "LEFT-TO-RIGHT MARK",
    0x200f: "RIGHT-TO-LEFT MARK",
    0x202a: "LEFT-TO-RIGHT EMBEDDING",
    0x202b: "RIGHT-TO-LEFT EMBEDDING",
    0x202c: "POP DIRECTIONAL FORMATTING",
    0x202d: "LEFT-TO-RIGHT OVERRIDE",
    0x202e: "RIGHT-TO-LEFT OVERRIDE",
    0x2060: "WORD JOINER",
    0x2061: "FUNCTION APPLICATION",
    0x2062: "INVISIBLE TIMES",
    0x2063: "INVISIBLE SEPARATOR",
    0x2064: "INVISIBLE PLUS",
    0x2066: "LEFT-TO-RIGHT ISOLATE",
    0x2067: "RIGHT-TO-LEFT ISOLATE",
    0x2068: "FIRST STRONG ISOLATE",
    0x2069: "POP DIRECTIONAL ISOLATE",
    0x2800: "BRAILLE PATTERN BLANK",
    0x3164: "HANGUL FILLER",
    0xfe0e: "VARIATION SELECTOR-15",
    0xfe0f: "VARIATION SELECTOR-16",
    0xfeff: "ZERO WIDTH NO-BREAK SPACE",
    0xffa0: "HALFWIDTH HANGUL FILLER",
};

/**
 * Lists the hidden characters of a text: the ones a reader cannot see.
 *
 * Each has a kind: `tag` for tag characters, `bidi` for the controls that
 * change the reading direction, `variation-selector`, `control` for control
 * characters other than tab, line feed and carriage return, `blank` for
 * characters that look like a space or a gap (Hangul fillers and the blank
 * braille pattern), and `invisible` for the rest, such as the zero width space,
 * the soft hyphen and a byte order mark.
 *
 * Ordinary uses are not listed: a zero width joiner inside an emoji sequence, a
 * variation selector after an emoji, a symbol or a Chinese character, a joiner
 * between letters of a script that needs it (Arabic and the Indic scripts, for
 * example), the direction marks in a text that has right-to-left letters, and
 * the flags of England, Scotland and Wales. The list is in text order and is
 * empty when nothing is hidden.
 *
 * @example
 * findHiddenCharacters("pay\u200Bpal");
 * // [{ kind: "invisible", index: 3, length: 1, codePoint: 8203, name: "ZERO WIDTH SPACE" }]
 * @example
 * findHiddenCharacters({ text: "a\u200B\u0000", kinds: ["control"] });
 * // [{ kind: "control", index: 2, length: 1, codePoint: 0, name: "NULL" }]
 * @see {@link stripHiddenCharacters}
 * @see {@link escapeHiddenCharacters}
 */
export function findHiddenCharacters(
    input: string | FindHiddenCharactersArgumentsType,
): HiddenCharacterType[] {
    const { text, kinds } =
        typeof input === "string" ? { text: input, kinds: undefined } : input;
    const isRightToLeft = rightToLeftPattern.test(text);
    const found: HiddenCharacterType[] = [];

    for (const match of text.matchAll(candidatePattern)) {
        const [character, flag] = match;
        if (flag !== undefined || "\t\n\r".includes(character)) continue;

        const kind = getKind(character);
        if (kinds !== undefined && !kinds.includes(kind)) continue;
        if (isOrdinaryUse(text, match.index, character, isRightToLeft))
            continue;

        const codePoint = character.codePointAt(0)!;
        const name = characterNames[codePoint];
        found.push({
            kind,
            index: match.index,
            length: character.length,
            codePoint,
            ...(name === undefined ? {} : { name }),
        });
    }

    return found;
}

/** Sorts one hidden character into its kind. */
function getKind(character: string): HiddenCharacterKindType {
    if (/[\u{E0000}-\u{E007F}]/u.test(character)) return "tag";
    if (/\p{Variation_Selector}/u.test(character)) return "variation-selector";
    if (/\p{Bidi_Control}/u.test(character)) return "bidi";
    if (/\p{Cc}/u.test(character)) return "control";
    if (/[\u115F\u1160\u2800\u3164\uFFA0]/u.test(character)) return "blank";

    return "invisible";
}

/** Tells whether the character at `index` does its normal work there. */
function isOrdinaryUse(
    text: string,
    index: number,
    character: string,
    isRightToLeft: boolean,
): boolean {
    if (/[\u061C\u200E\u200F]/u.test(character)) return isRightToLeft;

    // Long enough for an emoji with a skin tone and a selector. The neighbours
    // are tested one by one, because V8 misreads some classes before `$`.
    const before = [...text.slice(Math.max(0, index - 5), index)];
    const previous = before.at(-1) ?? "";
    const [next = ""] = text.slice(
        index + character.length,
        index + character.length + 2,
    );

    if (/\p{Variation_Selector}/u.test(character))
        return isSelectorInPlace(character, previous, next);
    if (character !== "\u200C" && character !== "\u200D") return false;

    const emoji = before.filter(
        (part) => !/[\p{Emoji_Modifier}\uFE0F]/u.test(part),
    );
    const joinsEmoji =
        character === "\u200D" &&
        /\p{Extended_Pictographic}/u.test(emoji.at(-1) ?? "") &&
        /\p{Extended_Pictographic}/u.test(next);

    // After a mark, such as a virama, a joiner may also end a word.
    return (
        joinsEmoji ||
        (joiningPattern.test(previous) &&
            (/\p{M}/u.test(previous) || joiningPattern.test(next)))
    );
}

/** Tells whether a variation selector follows a character it can change. */
function isSelectorInPlace(
    selector: string,
    previous: string,
    next: string,
): boolean {
    if (selector === "\uFE0E" || selector === "\uFE0F") {
        // A digit, # or * takes a selector only as part of a keycap.
        if (/[0-9#*]/u.test(previous)) return next === "\u20E3";

        return /[\p{Emoji}\p{S}\p{Ideographic}]/u.test(previous);
    }
    if (/[\u180B-\u180F]/u.test(selector))
        return /\p{Script=Mongolian}/u.test(previous);
    if (/[\uFE00-\uFE0D]/u.test(selector))
        return /[\p{S}\p{Ideographic}]/u.test(previous);

    return /\p{Ideographic}/u.test(previous);
}
