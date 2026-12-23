import { escapeRegExp } from "@sgx4u/string-toolkit";
import { getChoiceLabel, maxChoices } from "../utils/choice.util.js";
import type {
    ParseChoiceArgumentsType,
    ParsedChoiceType,
} from "./parse-choice.type.js";

/** A choice a reply picks, and where in the text it does. */
type PickType = {
    index: number;
    at: number;
    end: number;
    /** Whether later mentions of other choices leave this pick standing. */
    isStrong: boolean;
    /** Whether only the text of a choice without letters matched. */
    isNumber: boolean;
};

/** A letter the reply starts with, alone or behind `Option` or `Choice`. */
const leadingPattern =
    /^[\s*_([]*(?:(?:[Oo]ption|[Cc]hoice)[\s*_([]+([A-Z])(?![\p{L}\p{N}'])|([A-Z])(?=[*_]*[).:\]](?!\p{L}\.)|[*_]*[ \t]*\r?\n|[*_]*[ \t]+is[ \t]+(?:the[ \t]+)?(?:correct|right)\b))/u;

/** What follows a leading letter that is a label, and not a word in prose. */
const labelEndPattern =
    /^[*_]*(?:[).:\]]|[ \t]*(?:\r?\n|$)|[ \t]+is\s+(?:the\s+)?(?:correct|right)\b)/i;

/** A line that starts with the label `B`, as in a list of the options. */
const secondOptionPattern =
    /\n[ \t*_([]*(?:(?:[Oo]ption|[Cc]hoice)\s+)?B[*_]*[).:\]]/;

/** A later change of mind. The gaps are bounded, so long blank runs stay fast. */
const correctionPattern =
    /(?:^|[.!?\n])[\s*_]{0,20}(?:no[,.!]?\s{1,20})?(?:actually|wait|correction|on second thought|scratch that)\b/i;

/** Words that announce the pick, such as `answer is` or `I choose option`. */
const announcementPattern =
    /\b(?:[Aa]nswer(?:\s+(?:is|would\s+be))?|[Cc]orrect\s+(?:option|choice)\s+is|[Cc]hoose|[Pp]ick|[Ss]elect)\b[\s*_:]*(?:(?:[Oo]ption|[Cc]hoice)\s+)?[\s*_([]*/g;

/**
 * A letter from `B` to `Z` that stands alone, and so names a choice. `A` and
 * `I` are also words, so they are read by `markedLetterPattern`.
 */
const loneLetterPattern =
    /(?<![\p{L}\p{N}'’°-]|\p{L}\.)[B-HJ-Z](?![\p{L}\p{N}'’-]|\.\p{L})/gu;

/** An `A` or `I` written as a letter of a choice. */
const markedLetterPattern =
    /(?:(?:\b(?:[Oo]ption|[Cc]hoice|not|or|and)[\s*_([]+|[(/&,]\s*|\*\*)([AI])(?![\p{L}\p{N}'’])(?!\s+(?!(?:is|or|and)\b)\p{Ll})|(?<![\p{L}\p{N}])([AI])(?=\)))/gu;

/**
 * Returns which option of a multiple-choice question a reply picked, or
 * `undefined` when that is not clear.
 *
 * It reads a reply that is only a letter or only the text of a choice, one
 * that starts with a letter or `Option B`, and words such as `answer is B`,
 * `Answer: (B)`, `the correct option is B` or `I choose B`, also followed by
 * the choice text. A capital letter is needed except when it is the whole
 * reply. A reply that only mentions a choice gives `undefined`.
 *
 * Other choices named later are taken as explanation, as in
 * `B) Paris, not London`, after a clear pick: a letter at the very start
 * written `B)`, `B.`, `B:`, alone on its line or before `is correct`, or
 * `answer is`, `Answer:`, `correct option is` or `I choose`. It still gives
 * `undefined` when the pick is negated, is joined to a second one as in
 * `A or B`, comes with a pick of another choice or is followed by `Actually` or
 * `Wait` and another name, and when the reply lists the options from `A)`.
 *
 * Any other pick, such as `Option B` before plain words, gives `undefined`
 * when the reply names a second choice by letter or by text. `A` and `I` are
 * also words, so they name a second choice only when marked, as in `(A)`,
 * `option A` or `or A`. A choice without letters, such as a number, is picked
 * by its letter, or when its text is the whole reply. No choices, or more
 * than 26, give `undefined`.
 *
 * @example
 * parseChoice({ text: "The answer is **B**.", choices: ["Paris", "London"] })
 * // { index: 1, label: "B", choice: "London" }
 * parseChoice({ text: "The answer is A or B.", choices: ["Paris", "London"] }) // undefined
 * @see {@link formatChoices} Writes the lettered options.
 */
export function parseChoice({
    text,
    choices,
}: ParseChoiceArgumentsType): ParsedChoiceType | undefined {
    if (choices.length > maxChoices) return undefined;

    const index = readWholeReply(text, choices) ?? readPick(text, choices);
    if (index === undefined) return undefined;

    return { index, label: getChoiceLabel(index), choice: choices[index]! };
}

/** The choice a reply is, by its text or its letter. */
function readWholeReply(
    text: string,
    choices: readonly string[],
): number | undefined {
    const reply = simplify(text);
    const exact = choices.findIndex((choice) => simplify(choice) === reply);
    if (exact !== -1) return exact;

    return /^[a-z]$/.test(reply)
        ? findLabel(reply.toUpperCase(), choices)
        : undefined;
}

/** The one choice the reply picks. */
function readPick(
    text: string,
    choices: readonly string[],
): number | undefined {
    const picks = findPicks(text, choices);
    const kept = picks.filter((pick) => !isNegated(text, pick));
    const isKept = new Set(kept);
    const usable = kept.filter((pick) => !pick.isNumber);
    const winner = usable.find((pick) => pick.isStrong) ?? usable[0];
    if (!winner) return undefined;

    const { index } = winner;
    const isDisputed =
        kept.some(
            (pick) => pick.index !== index || isJoined(text, pick, choices),
        ) || picks.some((pick) => pick.index === index && !isKept.has(pick));
    if (isDisputed) return undefined;
    if (winner.isStrong && !correctionPattern.test(text.slice(winner.end))) {
        return index;
    }
    if (kept.length < picks.length) return undefined;

    return findNamed(text, choices).add(index).size === 1 ? index : undefined;
}

/** The picks at the start of the reply and after words that announce one. */
function findPicks(text: string, choices: readonly string[]): PickType[] {
    const picks: PickType[] = [];
    const leading = leadingPattern.exec(text);
    if (leading) {
        const label = (leading[1] ?? leading[2])!;
        const index = findLabel(label, choices);
        const end = leading[0].length;
        if (index !== undefined) {
            picks.push({
                index,
                at: 0,
                end: skipText(text, end, choices[index]!),
                isStrong:
                    labelEndPattern.test(text.slice(end, end + 40)) &&
                    !(label === "A" && secondOptionPattern.test(text)),
                isNumber: false,
            });
        }
    }
    for (const match of text.matchAll(announcementPattern)) {
        const start = match.index + match[0].length;
        const after = text.slice(start, start + 1000);
        const label = /^([A-Z])(?![\p{L}\p{N}'])/u.exec(after)?.[1];
        // `A` before a lower case word is most often the article.
        const isArticle = /^A\s+(?!(?:because|since|as|or|and)\b)\p{Ll}/u.test(
            after,
        );
        const isLabel = label !== undefined && !isArticle;
        const index = isLabel
            ? findLabel(label, choices)
            : findText(after, choices);
        if (index === undefined) continue;
        picks.push({
            index,
            at: match.index,
            end: isLabel
                ? skipText(text, start + 1, choices[index]!)
                : start + choices[index]!.length,
            isStrong: isClearPick(text, match.index, match[0]),
            isNumber: !isLabel && !/\p{L}/u.test(choices[index]!),
        });
    }

    return picks;
}

/** The end of a letter's pick: behind the text of its choice when it follows. */
function skipText(text: string, from: number, choice: string): number {
    const gap = /^[\s*_)\]:.–—-]*/.exec(text.slice(from, from + 40))![0];
    const start = from + gap.length;

    return findText(text.slice(start, start + choice.length + 1), [choice]) ===
        0
        ? start + choice.length
        : from;
}

/**
 * Whether announcing words state the reply's own answer, and not one it
 * reports, supposes or calls wrong.
 */
function isClearPick(text: string, at: number, words: string): boolean {
    const before = text.slice(Math.max(0, at - 80), at);
    if (/\b(?:if|whether)\b[^.!?\n]*$/i.test(before)) return false;
    if (/^answer/i.test(words)) {
        return (
            /^answer(?:\s+(?:is|would\s+be)\b|[\s*_]*:)/i.test(words) &&
            /(?:^|[.!?:,\n]|\b(?:the|my|final|correct|right|best|short|so|thus|therefore)\s)[\s*_#>]*$/i.test(
                before,
            )
        );
    }

    return (
        /^correct/i.test(words) ||
        /\bI(?:['’]d|['’]ll|\s+would|\s+will)?\s+$/.test(before)
    );
}

/** Whether a second choice is joined to a pick, as in `A or B`. */
function isJoined(
    text: string,
    { index, end }: PickType,
    choices: readonly string[],
): boolean {
    const rest = text.slice(end, end + 200);
    const join =
        /^[\s)\]*_"'`]*(?:(,?\s*(?:or\b|\/|&))|,(?:\s*and\b)?|and\b)\s*(?:(?:option|choice|also|maybe|possibly|perhaps|rather)\s+)*[([*_"']*/i.exec(
            rest,
        );
    if (!join) return false;

    const second = rest.slice(join[0].length);
    const label = /^[A-Z](?![\p{L}\p{N}'’])/u.exec(second)?.[0];
    const other = label ? findLabel(label, choices) : findText(second, choices);
    if (other === undefined || other === index) return false;
    // After a comma or `and`, only a choice that ends its clause is a pick.
    const tail = second.slice(label ? 1 : choices[other]!.length);

    return (
        join[1] !== undefined ||
        /^[ \t)\]*_"']*(?:$|[.!?,;/&\r\n]|(?:or|and)\b)/.test(tail)
    );
}

/** Whether the words just before or after a pick take it back. */
function isNegated(text: string, { at, end }: PickType): boolean {
    const clause = text
        .slice(Math.max(0, at - 80), at)
        .split(/[.!?;,:\n]/)
        .at(-1)!;

    return (
        /n['’]t\b|\b(?:not|never|cannot|dont)\b/i.test(clause) ||
        /^[\s*_)\]]*(?:(?:is|would\s+be)\s+(?:not|wrong|incorrect|false)\b|isn['’]t\b)/i.test(
            text.slice(end, end + 40),
        )
    );
}

/** Every choice the reply names, by its text or by its letter. */
function findNamed(text: string, choices: readonly string[]): Set<number> {
    const named = new Set<number>();
    let rest = text;
    // Longest first, so `York` is not found inside `New York`.
    const byLength = choices
        .map((choice, index) => ({ choice, index }))
        .filter(({ choice }) => /\p{L}/u.test(choice))
        .sort((first, second) => second.choice.length - first.choice.length);
    for (const { choice, index } of byLength) {
        // A short choice such as `No` is also a word, so its case must match.
        const pattern = new RegExp(
            `(?<![\\p{L}\\p{N}])${escapeRegExp(choice)}(?![\\p{L}\\p{N}])`,
            choice.length > 3 ? "giu" : "gu",
        );
        rest = rest.replace(pattern, (found) => {
            named.add(index);
            return " ".repeat(found.length);
        });
    }
    const letters = [
        ...Array.from(rest.matchAll(loneLetterPattern), (match) => match[0]),
        ...Array.from(
            rest.matchAll(markedLetterPattern),
            (match) => (match[1] ?? match[2])!,
        ),
    ];
    for (const letter of letters) {
        const index = findLabel(letter, choices);
        if (index !== undefined) named.add(index);
    }

    return named;
}

/** The position of a letter, when there is a choice for it. */
function findLabel(
    label: string,
    choices: readonly string[],
): number | undefined {
    const index = label.charCodeAt(0) - 65;

    return index < choices.length ? index : undefined;
}

/** The longest choice the text starts with. */
function findText(
    text: string,
    choices: readonly string[],
): number | undefined {
    const start = text.toLowerCase();
    let found: number | undefined;
    choices.forEach((choice, index) => {
        const value = choice.toLowerCase();
        const next = start.charAt(value.length);
        if (
            value !== "" &&
            start.startsWith(value) &&
            !/[\p{L}\p{N}]/u.test(next) &&
            (found === undefined || value.length > choices[found]!.length)
        ) {
            found = index;
        }
    });

    return found;
}

/** The text without case, surrounding marks and a closing full stop. */
function simplify(text: string): string {
    const marks = new Set([" ", "\n", "\r", "\t", "*", "_", '"', "'"]);
    for (const mark of ["(", ")", "[", "]", ".", "`"]) marks.add(mark);
    let start = 0;
    let end = text.length;
    while (start < end && marks.has(text[start]!)) start += 1;
    while (end > start && marks.has(text[end - 1]!)) end -= 1;

    return text.slice(start, end).toLowerCase();
}
