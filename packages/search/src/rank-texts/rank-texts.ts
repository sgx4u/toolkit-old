import { removeDiacritics, type LocaleType } from "@sgx4u/string-toolkit";
import { toCount } from "../utils/count.util.js";
import { removeInvisibleCharacters } from "../utils/invisible-characters.util.js";
import { foldCase, foldWidth } from "../utils/search-words.util.js";
import type {
    RankTextsArgumentsType,
    RankedTextType,
} from "./rank-texts.type.js";

/** Term-frequency saturation of Okapi BM25. */
const k1 = 1.2;

/** Length normalisation of Okapi BM25. */
const b = 0.75;

/**
 * Ranks texts against a query with Okapi BM25.
 *
 * Each result is `{ index, score }`, best first. A tie keeps the earlier text
 * first. Only texts that share a word with the query are returned. Words are
 * split as `countWords` of `@sgx4u/string-toolkit` splits them and compared without case and,
 * unless `ignoreDiacritics` is `false`, without Latin accents. A curly
 * apostrophe equals a straight one, and full-width letters and digits are
 * ordinary ones. A soft
 * hyphen or another invisible character inside a word is skipped, and a
 * zero-width space separates words. Stop
 * words stay, and words are not stemmed. The score uses `k1` 1.2, `b` 0.75 and
 * the non-negative IDF `log(1 + (N - n + 0.5) / (n + 0.5))`. A word the query
 * repeats counts as often as it is there. An empty query, or a query with no
 * word, returns `[]`. `limit` cuts the list after ranking. To fuse this
 * ranking with another, pass both to `fuseRankings`. Nothing throws and no input is
 * mutated.
 *
 * @example
 * rankTexts({ texts: ["cat dog", "bird", "cat cat"], query: "cat" }).map((match) => match.index)
 * // [2, 0]
 * rankTexts({ texts: ["Tea house", "Café menu"], query: "cafe" }).map((match) => match.index) // [1]
 * rankTexts({ texts: ["cat"], query: "" }) // []
 * @see {@link findClosestMatches} Ranks candidates by edit similarity.
 * @see {@link searchItems} Searches objects, with word starts and typos.
 */
export function rankTexts({
    texts,
    query,
    limit,
    locale,
    ignoreDiacritics = true,
}: RankTextsArgumentsType): RankedTextType[] {
    const segmenter = createWordSegmenter(locale);
    const readWords = (text: string): string[] => {
        const written = foldWidth(removeInvisibleCharacters(text))
            .normalize("NFC")
            .replace(/[\u2018\u2019\u02BC]/g, "'");

        return listWords(
            ignoreDiacritics ? removeDiacritics(written) : written,
            segmenter,
        );
    };
    const queryWords = countOccurrences(readWords(query));
    if (queryWords.size === 0 || texts.length === 0) return [];

    const documents = texts.map(readWords);
    const documentCount = documents.length;
    const averageLength =
        documents.reduce((sum, words) => sum + words.length, 0) / documentCount;
    const documentFrequency = countDocumentFrequency(documents, queryWords);
    const ranked: RankedTextType[] = [];
    for (const [index, words] of documents.entries()) {
        const score = scoreDocument({
            words,
            queryWords,
            documentCount,
            averageLength,
            documentFrequency,
        });
        if (score > 0) ranked.push({ index, score });
    }

    ranked.sort((left, right) =>
        right.score === left.score
            ? left.index - right.index
            : right.score - left.score,
    );

    return ranked.slice(0, limit === undefined ? undefined : toCount(limit));
}

/** The word segmenter of `locale`, or of `"en"` for an omitted, empty or malformed one. */
function createWordSegmenter(locale: LocaleType = []): Intl.Segmenter {
    const options = { granularity: "word" } as const;
    if (locale.length === 0) return new Intl.Segmenter("en", options);

    try {
        return new Intl.Segmenter(locale as string | string[], options);
    } catch {
        return new Intl.Segmenter("en", options);
    }
}

/** Word-like segments of `text`, folded to lower case. */
function listWords(text: string, segmenter: Intl.Segmenter): string[] {
    const words: string[] = [];
    for (const { segment, isWordLike } of segmenter.segment(text)) {
        if (isWordLike === true) words.push(foldCase(segment));
    }

    return words;
}

/** How often each word occurs. */
function countOccurrences(words: readonly string[]): Map<string, number> {
    const counts = new Map<string, number>();
    for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);

    return counts;
}

/** How many documents contain each query word. */
function countDocumentFrequency(
    documents: readonly (readonly string[])[],
    queryWords: ReadonlyMap<string, number>,
): Map<string, number> {
    const frequency = new Map<string, number>();
    for (const word of queryWords.keys()) frequency.set(word, 0);
    for (const words of documents) {
        const present = new Set(words);
        for (const word of queryWords.keys()) {
            if (present.has(word)) {
                frequency.set(word, (frequency.get(word) ?? 0) + 1);
            }
        }
    }

    return frequency;
}

/** BM25 score of one document, or `0` when it shares no query word. */
function scoreDocument({
    words,
    queryWords,
    documentCount,
    averageLength,
    documentFrequency,
}: {
    words: readonly string[];
    queryWords: ReadonlyMap<string, number>;
    documentCount: number;
    averageLength: number;
    documentFrequency: Map<string, number>;
}): number {
    if (words.length === 0) return 0;

    const counts = countOccurrences(words);
    let score = 0;
    const lengthNorm =
        1 - b + b * (averageLength === 0 ? 0 : words.length / averageLength);
    for (const [word, queryCount] of queryWords) {
        const frequency = counts.get(word) ?? 0;
        if (frequency === 0) continue;
        const n = documentFrequency.get(word) ?? 0;
        const idf = Math.log(1 + (documentCount - n + 0.5) / (n + 0.5));
        score +=
            (queryCount * idf * (frequency * (k1 + 1))) /
            (frequency + k1 * lengthNorm);
    }

    return score;
}
