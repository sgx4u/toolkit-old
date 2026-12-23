import { getChoiceLabel, maxChoices } from "../utils/choice.util.js";
import type {
    ParseChoiceArgumentsType,
    ParsedChoiceType,
} from "./parse-choice.type.js";

/** Words that announce the pick, such as `answer is` or `I choose option`. */
const announcementPattern =
    /\b(?:[Aa]nswer(?:\s+is)?|[Cc]hoose|[Pp]ick|[Ss]elect)\b[\s*_:]*(?:(?:[Oo]ption|[Cc]hoice)\s+)?[\s*_([]*/g;

/**
 * Returns which option of a multiple-choice question a reply picked, or
 * `undefined` when that is not clear.
 *
 * It reads a reply that is only a letter or only the text of a choice, one
 * that starts with a letter and `.`, `)` or `:`, and words such as
 * `answer is B`, `Answer: (B)` or `I choose option B`, also followed by the
 * choice text. The letter must be a capital except when it is the whole reply.
 * A reply that only mentions a choice, or that announces two different ones,
 * gives `undefined`. No choices, or more than 26, give `undefined`.
 *
 * @example
 * parseChoice({ text: "The answer is **B**.", choices: ["Paris", "London"] })
 * // { index: 1, label: "B", choice: "London" }
 * parseChoice({ text: "Both are nice.", choices: ["Paris", "London"] }) // undefined
 * @see {@link formatChoices} Writes the lettered options.
 */
export function parseChoice({
    text,
    choices,
}: ParseChoiceArgumentsType): ParsedChoiceType | undefined {
    if (choices.length > maxChoices) return undefined;

    const index =
        readWholeReply(text, choices) ?? readAnnouncement(text, choices);
    if (index === undefined || index < 0) return undefined;

    return { index, label: getChoiceLabel(index), choice: choices[index]! };
}

/** The choice a reply is, or starts with. */
function readWholeReply(
    text: string,
    choices: readonly string[],
): number | undefined {
    const reply = simplify(text);
    const exact = choices.findIndex((choice) => simplify(choice) === reply);
    if (exact !== -1) return exact;
    if (/^[a-z]$/.test(reply)) {
        return findLabel(reply.toUpperCase(), choices);
    }
    const prefix = /^[\s*_([]*([A-Z])[).:\]]/.exec(text);

    return prefix ? findLabel(prefix[1]!, choices) : undefined;
}

/** The one choice the reply announces, or nothing when it announces two. */
function readAnnouncement(
    text: string,
    choices: readonly string[],
): number | undefined {
    const found = new Set<number>();
    for (const match of text.matchAll(announcementPattern)) {
        const after = text.slice(match.index + match[0].length);
        const label = /^([A-Z])(?![\p{L}\p{N}'])/u.exec(after);
        const index = label
            ? findLabel(label[1]!, choices)
            : findText(after, choices);
        if (index !== undefined) found.add(index);
    }

    return found.size === 1 ? [...found][0] : undefined;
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
    const start = text.slice(0, 1000).toLowerCase();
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
