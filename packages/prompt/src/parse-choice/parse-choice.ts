import { escapeRegExp } from "@sgx4u/string-toolkit";
import { getChoiceLabel, maxChoices } from "../utils/choice.util.js";
import type {
    ParseChoiceArgumentsType,
    ParsedChoiceType,
} from "./parse-choice.type.js";

/** A choice a reply picks, and where in the text it does. */
type PickType = { index: number; at: number; end: number };

/** A letter the reply starts with, alone or behind `Option` or `Choice`. */
const leadingPattern =
    /^[\s*_([]*(?:(?:[Oo]ption|[Cc]hoice)[\s*_([]+([A-Z])(?![\p{L}\p{N}'])|([A-Z])(?=[).:\]](?!\p{L}\.)))/u;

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
 * that starts with `B)`, `B.`, `B:` or `Option B`, and words such as
 * `answer is B`, `Answer: (B)`, `the correct option is B` or `I choose B`,
 * also followed by the choice text. A capital letter is needed except when it
 * is the whole reply. A reply that only mentions a choice gives `undefined`.
 * So does one that negates its pick, or that names a second choice by letter
 * or by text, also in an explanation such as `B) Paris, not London`. The text
 * of a choice without letters, such as a number, is not looked for. No
 * choices, or more than 26, give `undefined`.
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

/** The one choice the reply picks, when it names no other. */
function readPick(
    text: string,
    choices: readonly string[],
): number | undefined {
    const picks = findPicks(text, choices);
    const [first] = picks;
    if (!first || picks.some((pick) => isNegated(text, pick))) return undefined;

    const named = findNamed(text, choices);
    for (const { index } of picks) named.add(index);

    return named.size === 1 ? first.index : undefined;
}

/** The picks at the start of the reply and after words that announce one. */
function findPicks(text: string, choices: readonly string[]): PickType[] {
    const picks: PickType[] = [];
    const leading = leadingPattern.exec(text);
    if (leading) {
        const index = findLabel((leading[1] ?? leading[2])!, choices);
        if (index !== undefined) {
            picks.push({ index, at: 0, end: leading[0].length });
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
        const index =
            label !== undefined && !isArticle
                ? findLabel(label, choices)
                : findText(after, choices);
        if (index === undefined) continue;
        const length = label && !isArticle ? 1 : choices[index]!.length;
        picks.push({ index, at: match.index, end: start + length });
    }

    return picks;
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
