import { emojiKeywordTable } from "../data/emoji-keywords.data.js";
import { getEmojiCatalog } from "../utils/catalog.util.js";
import type {
    EmojiMatchType,
    SearchEmojisOptionsType,
} from "./search-emojis.type.js";

/** The texts of one emoji that a query is compared with. */
type SearchEntryType = {
    emoji: string;
    name: string;
    shortcodes: string[];
    nameText: string;
    nameWords: string[];
    keywords: string[];
    allWords: string[];
};

/** A query in the forms that the texts of an emoji are compared in. */
type SearchQueryType = {
    code: string;
    text: string;
    words: string[];
};

/** A longer query matches no shortcode, name or set of keywords. */
const longestQuery = 200;

let index: SearchEntryType[] | undefined;

/**
 * Finds the emoji that match what a user types, best first.
 *
 * The query is compared with shortcodes, English names and CLDR keywords,
 * without case or accents. A leading or closing `:` is ignored. The order
 * is: the exact shortcode, the exact name, the exact keyword, a shortcode
 * that starts with the query, words of the name, words of the name or a
 * keyword, then a shortcode that contains the query. Matches of one kind
 * keep the order of Unicode. Emoji with a skin tone are left out. An empty
 * query, a query over 200 characters and a query with no match give `[]`.
 * Nothing throws and no input is mutated.
 *
 * @example
 * searchEmojis({ query: ":smile", limit: 2 }).map((match) => match.emoji)
 * // ["😄", "😀"]
 * @see {@link listEmojis} Lists every emoji.
 */
export function searchEmojis(
    options: SearchEmojisOptionsType,
): EmojiMatchType[] {
    const { query, limit = Number.POSITIVE_INFINITY } = options;
    const parsed = parseQuery(query);
    if (parsed === undefined) return [];

    const ranked: { rank: number; entry: SearchEntryType }[] = [];
    for (const entry of getIndex()) {
        const rank = rankEntry(entry, parsed);
        if (rank !== undefined) ranked.push({ rank, entry });
    }

    return ranked
        .sort((first, second) => first.rank - second.rank)
        .slice(0, Math.max(0, Math.floor(limit)))
        .map(({ entry }) => ({
            emoji: entry.emoji,
            name: entry.name,
            shortcodes: [...entry.shortcodes],
        }));
}

/** Reads a query, or `undefined` when nothing can match it. */
function parseQuery(query: string): SearchQueryType | undefined {
    if (query.length > longestQuery) return undefined;

    const trimmed = foldText(query.trim()).replace(/^:|:$/g, "");
    if (trimmed === "") return undefined;

    const words = splitWords(trimmed);

    return {
        code: trimmed.replaceAll(" ", "_"),
        text: words.join(" "),
        words,
    };
}

/** Lowers the case of `text` and drops its accents. */
function foldText(text: string): string {
    return text
        .normalize("NFD")
        .replace(/\p{Mn}/gu, "")
        .toLowerCase();
}

/** Splits folded text into its words. */
function splitWords(text: string): string[] {
    return text.split(/[^\p{L}\p{N}+]+/u).filter((word) => word !== "");
}

/** Builds the search texts of every emoji on first use. */
function getIndex(): SearchEntryType[] {
    if (index !== undefined) return index;

    const keywordsByEmoji = new Map<string, string>();
    for (const line of emojiKeywordTable.split("\n")) {
        const [emoji = "", keywords = ""] = line.split("\t");
        keywordsByEmoji.set(emoji, keywords);
    }

    index = getEmojiCatalog().map(({ emoji, name, shortcodes }) => {
        const nameWords = splitWords(foldText(name));
        const keywords = foldText(keywordsByEmoji.get(emoji) ?? "")
            .split("|")
            .filter((keyword) => keyword !== "");

        return {
            emoji,
            name,
            shortcodes,
            nameText: nameWords.join(" "),
            nameWords,
            keywords,
            allWords: [...nameWords, ...keywords.flatMap(splitWords)],
        };
    });

    return index;
}

/** How well `entry` matches, from 0 for the best, or `undefined`. */
function rankEntry(
    entry: SearchEntryType,
    query: SearchQueryType,
): number | undefined {
    const { code, text, words } = query;
    if (entry.shortcodes.includes(code)) return 0;
    if (entry.nameText === text) return 1;
    if (entry.keywords.includes(text)) return 2;
    if (entry.shortcodes.some((alias) => alias.startsWith(code))) return 3;
    if (hasWordStarts(entry.nameWords, words)) return 4;
    if (hasWordStarts(entry.allWords, words)) return 5;
    if (entry.shortcodes.some((alias) => alias.includes(code))) return 6;

    return undefined;
}

/** Whether every word of the query starts one of `candidates`. */
function hasWordStarts(candidates: string[], words: string[]): boolean {
    return (
        words.length > 0 &&
        words.every((word) =>
            candidates.some((candidate) => candidate.startsWith(word)),
        )
    );
}
