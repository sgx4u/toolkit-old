import { getDamerauLevenshteinDistance } from "@sgx4u/string-toolkit";
import type { FuzzyMatchRangeType } from "../find-fuzzy-matches/find-fuzzy-matches.type.js";
import { toCount } from "../utils/count.util.js";
import {
    foldSearchText,
    isUnspacedWord,
    listFieldTexts,
    listSearchWords,
    searchWordExpression,
} from "../utils/search-words.util.js";
import type {
    SearchItemMatchType,
    SearchItemsArgumentsType,
    SearchedItemType,
    SearchFieldSourceType,
    SearchFieldType,
} from "./search-items.type.js";

/** A field in its long form. */
type WeightedFieldType<Item> = {
    by: SearchFieldSourceType<Item>;
    weight?: number;
};

/** A field as the search reads it. */
type ResolvedFieldType<Item> = {
    name: (keyof Item & string) | number;
    read: SearchFieldSourceType<Item>;
    weight: number;
};

/** A word of the query with the words of the items it was compared with. */
type QueryWordType = {
    text: string;
    units: number;
    typos: number;
    qualities: Map<string, WordMatchType>;
};

/**
 * How well one word matches a query word: `quality` from 0 to 1, and the
 * span of the word, without case and accents, that matched.
 */
type WordMatchType = { quality: number; start: number; length: number };

const noMatch: WordMatchType = { quality: 0, start: 0, length: 0 };

/** The longest query word that may have a typo. */
const longestTypoWord = 64;

/**
 * Searches a list of objects, as a search box over a table does.
 *
 * An item matches when each word of the query matches a word of one of its
 * fields, in any order. Case, Latin accents and apostrophes are ignored, and
 * other punctuation separates words. A query word matches a word that is
 * equal to it or starts with it. A word of 4 to 7 characters also matches
 * with one typo and a longer one with two, where a typo is a missing, extra,
 * wrong or swapped character. From 5 characters, the typos may be in the
 * start of a longer word, so a half-typed word matches. A word of digits
 * only, or of more than 64 characters, has no typos. In Chinese, Japanese,
 * Thai and other scripts written without spaces, a query word also matches
 * inside a word.
 *
 * The best match comes first. An equal word counts more than a start of a
 * word, which counts more than a typo. A field with a higher weight counts
 * more, and so, slightly, does a text with fewer words. Equal scores keep the
 * order of the items. A query with no letter or digit returns every item in
 * order with score `0` and no matches. The words of every field are read on
 * each call. Nothing throws and no input is mutated.
 *
 * @example
 * const files = [{ name: "Tax receipt" }, { name: "Recipe book" }];
 * searchItems({ items: files, query: "reciept", fields: ["name"] }).map((result) => result.item.name)
 * // ["Tax receipt"]
 * searchItems({ items: files, query: "book rec", fields: ["name"] })[0]?.matches
 * // [{ field: "name", text: "Recipe book", ranges: [{ start: 0, end: 3 }, { start: 7, end: 11 }] }]
 * @see {@link findFuzzyMatches} Matches a few letters of one text, for a command palette.
 * @see {@link matchesSearchQuery} Applies phrases, exclusions and fields.
 * @see {@link rankTexts} Ranks long texts by relevance.
 */
export function searchItems<Item>({
    items,
    query,
    fields,
    limit,
    minimumScore = 0,
}: SearchItemsArgumentsType<Item>): SearchedItemType<Item>[] {
    const end = limit === undefined ? undefined : toCount(limit);
    const queryWords = [...new Set(listSearchWords(query))].map(toQueryWord);
    if (queryWords.length === 0) {
        return items
            .slice(0, end)
            .map((item, index) => ({ item, index, score: 0, matches: [] }));
    }

    const resolved = resolveFields(fields);
    const scored: { item: Item; index: number; score: number }[] = [];
    for (const [index, item] of items.entries()) {
        const score = scoreItem(item, resolved, queryWords);
        if (score > 0 && !(score < minimumScore)) {
            scored.push({ item, index, score });
        }
    }
    // The sort is stable, so equal scores keep the order of the items.
    scored.sort((left, right) => right.score - left.score);

    return scored.slice(0, end).map((result) => ({
        ...result,
        matches: listMatches(result.item, resolved, queryWords),
    }));
}

/** Reads a query word and how many typos its length allows. */
function toQueryWord(text: string): QueryWordType {
    const units = Array.from(text).length;
    let typos = units < 4 ? 0 : units < 8 ? 1 : 2;
    if (units > longestTypoWord || /^\p{N}+$/u.test(text)) typos = 0;

    return { text, units, typos, qualities: new Map() };
}

/** The fields to search, each weight as a part of the highest one. */
function resolveFields<Item>(
    fields: readonly SearchFieldType<Item>[],
): ResolvedFieldType<Item>[] {
    const resolved = fields.map((field, index): ResolvedFieldType<Item> => {
        const { by, weight = 1 }: WeightedFieldType<Item> =
            typeof field === "object" ? field : { by: field };

        return { name: typeof by === "string" ? by : index, read: by, weight };
    });
    const used = resolved.filter(
        ({ weight }) => weight > 0 && weight < Infinity,
    );
    const highest = used.reduce(
        (most, { weight }) => Math.max(most, weight),
        0,
    );

    return used.map((field) => ({ ...field, weight: field.weight / highest }));
}

/** The texts of one field of an item. */
function readTexts<Item>(
    item: Item,
    { read }: ResolvedFieldType<Item>,
): string[] {
    return listFieldTexts(
        typeof read === "function"
            ? read(item)
            : (item[read] as string | undefined),
    );
}

/** The mean of the best match of each query word, or `0` when one has none. */
function scoreItem<Item>(
    item: Item,
    fields: readonly ResolvedFieldType<Item>[],
    queryWords: readonly QueryWordType[],
): number {
    const lines = fields.flatMap((field) =>
        readTexts(item, field).map((text) => {
            const words = listSearchWords(text);

            return { words, factor: field.weight * (0.9 + 0.1 / words.length) };
        }),
    );
    let sum = 0;
    for (const query of queryWords) {
        let best = 0;
        for (const { words, factor } of lines) {
            for (const word of words) {
                best = Math.max(best, matchWord(query, word).quality * factor);
            }
        }
        // Most items fail at once, however long the query is.
        if (best === 0) return 0;
        sum += best;
    }

    return sum / queryWords.length;
}

/** The match of `word`, worked out once for each different word. */
function matchWord(query: QueryWordType, word: string): WordMatchType {
    let match = query.qualities.get(word);
    if (match === undefined) {
        match = compareWords(query, word);
        query.qualities.set(word, match);
    }

    return match;
}

/** How `word` matches the query word. */
function compareWords(query: QueryWordType, word: string): WordMatchType {
    const { text } = query;
    const length = text.length;
    if (word === text) return { quality: 1, start: 0, length };
    if (word.startsWith(text)) {
        const quality = 0.75 + (0.15 * length) / word.length;

        return { quality, start: 0, length };
    }
    if (isUnspacedWord(text)) {
        const start = word.indexOf(text);
        if (start !== -1) return { quality: 0.7, start, length };
    }

    return compareWithTypos(query, word);
}

/** A match of the whole of `word`, or of its start, with typos. */
function compareWithTypos(
    { text, units, typos }: QueryWordType,
    word: string,
): WordMatchType {
    if (typos === 0 || word.length < text.length - typos) return noMatch;
    // Each typo leaves at most one character of the query without a partner,
    // so this cheap count rules out most words before a distance is taken.
    const head = word.slice(0, text.length + typos);
    let absent = 0;
    for (const character of text) {
        if (!head.includes(character)) absent += 1;
        if (absent > typos) return noMatch;
    }

    if (word.length <= text.length + typos) {
        const distance = measure(text, word);
        if (distance <= typos) {
            return {
                quality: 0.65 - 0.15 * distance,
                start: 0,
                length: word.length,
            };
        }
    }
    if (units < 5) return noMatch;

    let best = noMatch;
    const longest = Math.min(word.length - 1, text.length + typos);
    for (let length = text.length - typos; length <= longest; length += 1) {
        const distance = measure(text, word.slice(0, length));
        const quality = distance <= typos ? 0.45 - 0.1 * distance : 0;
        if (quality > best.quality) best = { quality, start: 0, length };
    }

    return best;
}

/** The number of typos between two short words. */
function measure(first: string, second: string): number {
    return getDamerauLevenshteinDistance({
        first,
        second,
        unit: "codePoint",
    }) as number;
}

/** The matched spans of each field value of one item. */
function listMatches<Item>(
    item: Item,
    fields: readonly ResolvedFieldType<Item>[],
    queryWords: readonly QueryWordType[],
): SearchItemMatchType<Item>[] {
    const matches: SearchItemMatchType<Item>[] = [];
    for (const field of fields) {
        for (const text of readTexts(item, field)) {
            const ranges = listRanges(text, queryWords);
            if (ranges.length > 0) {
                matches.push({ field: field.name, text, ranges });
            }
        }
    }

    return matches;
}

/** The spans of `text` that the query words match, in order. */
function listRanges(
    text: string,
    queryWords: readonly QueryWordType[],
): FuzzyMatchRangeType[] {
    const ranges: FuzzyMatchRangeType[] = [];
    for (const { 0: written, index } of text.matchAll(searchWordExpression)) {
        const [word] = listSearchWords(written);
        if (word === undefined) continue;

        let from = Infinity;
        let to = 0;
        for (const query of queryWords) {
            const match = matchWord(query, word);
            if (match.quality === 0) continue;
            from = Math.min(from, match.start);
            to = Math.max(to, match.start + match.length);
        }
        if (to === 0) continue;

        const span = locateSpan(written, from, to);
        ranges.push({ start: index + span.start, end: index + span.end });
    }

    return ranges;
}

/**
 * The span of a written word that gives the characters `from` to `to` of the
 * word without case, accents and apostrophes.
 */
function locateSpan(
    written: string,
    from: number,
    to: number,
): FuzzyMatchRangeType {
    let start = 0;
    let end = written.length;
    let folded = 0;
    // A letter and its marks are one step, so a span never parts them.
    for (const { 0: cluster, index } of written.matchAll(/\P{M}\p{M}*/gu)) {
        if (folded <= from) start = index;
        folded += foldSearchText(cluster).replace(
            /['\u2018\u2019\u02BC]/g,
            "",
        ).length;
        if (folded >= to) {
            end = index + cluster.length;
            break;
        }
    }

    return { start, end };
}
