import {
    isUnspacedWord,
    listFieldTexts,
    listSearchWords,
} from "../utils/search-words.util.js";
import type { MatchesSearchQueryArgumentsType } from "./matches-search-query.type.js";

/**
 * Whether an item passes a search query, to filter a list with it.
 *
 * Every term that is not excluded must be there, and no excluded one. A term
 * is there when one value holds all its words, whole and in a row, so
 * `help` is in `"help wanted"` and not in `"helpful"`. Case, Latin accents
 * and apostrophes are ignored, and punctuation is not compared. In Chinese,
 * Japanese, Thai and other scripts written without spaces, a term may be a
 * part of a word. A term of a field that `fields` does not have is not there.
 * A term with no letter or digit is ignored, and no terms give `true`. Give
 * `parseSearchQuery` the names of `fields`, so that any other word with a
 * colon stays a word. Nothing throws and no input is mutated.
 *
 * @example
 * const terms = parseSearchQuery('crash label:"help wanted" -author:bob');
 * matchesSearchQuery({ terms, text: "Crash on save", fields: { label: ["bug", "help wanted"], author: "ann" } })
 * // true
 * matchesSearchQuery({ terms, text: "Crash on save", fields: { label: "help wanted", author: "Bob" } })
 * // false
 * @see {@link parseSearchQuery} Reads the terms from what was typed.
 * @see {@link searchItems} Ranks a list by a query, with typos.
 */
export function matchesSearchQuery({
    terms,
    text,
    fields = {},
}: MatchesSearchQueryArgumentsType): boolean {
    const byName = new Map<string, string[]>();
    for (const [name, value] of Object.entries(fields)) {
        const key = name.toLowerCase();
        const lines = listFieldTexts(value).map(joinWords);
        byName.set(key, [...(byName.get(key) ?? []), ...lines]);
    }
    const everywhere = [
        ...listFieldTexts(text).map(joinWords),
        ...[...byName.values()].flat(),
    ];

    return terms.every((term) => {
        const wanted = joinWords(term.text);
        if (wanted.trim() === "") return true;

        const lines =
            term.field === undefined
                ? everywhere
                : (byName.get(term.field.toLowerCase()) ?? []);
        // Without the outer spaces, a part of a word is found too.
        const needle = isUnspacedWord(wanted) ? wanted.trim() : wanted;

        return lines.some((line) => line.includes(needle)) !== term.isExcluded;
    });
}

/** The words of `text` with one space between and around them. */
function joinWords(text: string): string {
    return ` ${listSearchWords(text).join(" ")} `;
}
