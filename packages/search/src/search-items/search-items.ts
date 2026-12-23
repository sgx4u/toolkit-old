import { getDamerauLevenshteinDistance } from "@sgx4u/string-toolkit";
import type { FuzzyMatchRangeType } from "../find-fuzzy-matches/find-fuzzy-matches.type.js";
import { toCount } from "../utils/count.util.js";
import { findOccurrences } from "../utils/find-occurrences.util.js";
import {
    clusterExpression,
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

/** The most different words of a query that are searched for. */
const mostQueryWords = 64;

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
 * inside a word, and a word of another script ends where such a script
 * begins, so `iphone` is found in `"新しいiPhoneを買う"`. Full-width letters
 * and digits are ordinary ones. A soft hyphen or another invisible character
 * inside a word is skipped, and a zero-width space separates words. Only the first 64 different words of a query are used; the
 * rest are ignored.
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
 * searchItems({ items: ["東京の新しい都庁"], query: "東京 庁", fields: [String] })[0]?.matches[0]?.ranges
 * // [{ start: 0, end: 2 }, { start: 7, end: 8 }]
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
    const queryWords = [...new Set(listSearchWords(query))]
        .slice(0, mostQueryWords)
        .map(toQueryWord);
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
    let rest = head;
    let absent = 0;
    for (const character of text) {
        const at = rest.indexOf(character);
        // A character of the word is the partner of one character only.
        if (at !== -1) {
            rest = rest.slice(0, at) + rest.slice(at + character.length);
        } else if ((absent += 1) > typos) {
            return noMatch;
        }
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

        const spans = listWordSpans(word, queryWords);
        if (spans.length === 0) continue;

        for (const { start, end } of locateSpans(written, spans)) {
            const last = ranges[ranges.length - 1];
            // Two words touch where a script without spaces meets another.
            if (last?.end === index + start) last.end = index + end;
            else ranges.push({ start: index + start, end: index + end });
        }
    }

    return ranges;
}

/**
 * The spans of a word, without case and accents, that the query words match.
 * Spans that overlap or touch are one.
 */
function listWordSpans(
    word: string,
    queryWords: readonly QueryWordType[],
): FuzzyMatchRangeType[] {
    // The furthest end of the matches that start at each place.
    const reach = new Int32Array(word.length);
    const mark = (start: number, length: number): void => {
        reach[start] = Math.max(reach[start] as number, start + length);
    };
    for (const query of queryWords) {
        const match = matchWord(query, word);
        if (match.quality === 0) continue;

        const { text } = query;
        // A word of a script without spaces can be there more than once.
        if (isUnspacedWord(text) && word.includes(text)) {
            for (const start of findOccurrences(word, text)) {
                mark(start, text.length);
            }
        } else {
            mark(match.start, match.length);
        }
    }

    const spans: FuzzyMatchRangeType[] = [];
    for (const [start, end] of reach.entries()) {
        const last = spans[spans.length - 1];
        if (end === 0) continue;
        if (last !== undefined && start <= last.end) {
            last.end = Math.max(last.end, end);
        } else {
            spans.push({ start, end });
        }
    }

    return spans;
}

/**
 * The spans of a written word that give the `spans` of the word without case,
 * accents and apostrophes. A character and its marks are never parted.
 */
function locateSpans(
    written: string,
    spans: readonly FuzzyMatchRangeType[],
): FuzzyMatchRangeType[] {
    const located: FuzzyMatchRangeType[] = [];
    let folded = 0;
    let next = 0;
    for (const { 0: cluster, index } of written.matchAll(clusterExpression)) {
        const before = folded;
        folded += foldSearchText(cluster).replace(
            /['\u2018\u2019\u02BC]/g,
            "",
        ).length;
        while (next < spans.length && spans[next]!.end <= before) next += 1;
        const span = spans[next];
        if (span === undefined) break;
        if (span.start >= folded) continue;

        const end = index + cluster.length;
        const last = located[located.length - 1];
        if (last?.end === index) last.end = end;
        else located.push({ start: index, end });
    }

    return located;
}
