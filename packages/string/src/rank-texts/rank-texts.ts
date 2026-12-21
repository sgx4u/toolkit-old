import { toCount } from "../utils/count.util.js";
import { readLocale } from "../utils/locale.util.js";
import { getSegmenter } from "../utils/segmenter.util.js";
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
 * Each result is `{ index, score }`, best first. A tie keeps the earlier
 * text first. Only texts that share a word with the query are returned.
 * Words are split as {@link countWords} splits them and compared without
 * case. Stop words stay, and words are not stemmed. The score uses `k1`
 * 1.2, `b` 0.75 and the non-negative IDF
 * `log(1 + (N - n + 0.5) / (n + 0.5))`. An empty query, or a query with no
 * word, returns `[]`. `limit` cuts the list after ranking. To fuse this
 * ranking with another, give each list a reciprocal-rank score
 * `1 / (k + rank)` and add the scores of the same index. Nothing throws
 * and no input is mutated.
 *
 * @example
 * rankTexts({ texts: ["cat dog", "bird", "cat cat"], query: "cat" }).map((match) => match.index)
 * // [2, 0]
 * rankTexts({ texts: ["cat"], query: "" }) // []
 * @see {@link countWords} Splits the same words.
 * @see {@link extractKeywords} Counts content words after stop words are dropped.
 * @see {@link findClosestMatches} Ranks candidates by edit similarity.
 */
export function rankTexts({
    texts,
    query,
    limit,
    locale,
}: RankTextsArgumentsType): RankedTextType[] {
    const tags = readLocale(locale);
    const queryWords = uniqueWords(listWords(query, tags));
    if (queryWords.length === 0 || texts.length === 0) return [];

    const documents = texts.map((text) => listWords(text, tags));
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

/** Word-like segments of `text`, folded to lower case. */
function listWords(text: string, locale: string[] | undefined): string[] {
    const words: string[] = [];
    for (const { segment, isWordLike } of getSegmenter("word", locale).segment(
        text,
    )) {
        if (isWordLike === true) words.push(segment.toLowerCase());
    }

    return words;
}

/** Distinct words, in first-seen order. */
function uniqueWords(words: readonly string[]): string[] {
    const seen = new Set<string>();
    const unique: string[] = [];
    for (const word of words) {
        if (seen.has(word)) continue;
        seen.add(word);
        unique.push(word);
    }

    return unique;
}

/** How many documents contain each query word. */
function countDocumentFrequency(
    documents: readonly (readonly string[])[],
    queryWords: readonly string[],
): Map<string, number> {
    const frequency = new Map<string, number>();
    for (const word of queryWords) frequency.set(word, 0);
    for (const words of documents) {
        const present = new Set(words);
        for (const word of queryWords) {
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
    queryWords: readonly string[];
    documentCount: number;
    averageLength: number;
    documentFrequency: Map<string, number>;
}): number {
    if (words.length === 0) return 0;

    const counts = new Map<string, number>();
    for (const word of words) {
        counts.set(word, (counts.get(word) ?? 0) + 1);
    }

    let score = 0;
    const lengthNorm =
        1 - b + b * (averageLength === 0 ? 0 : words.length / averageLength);
    for (const word of queryWords) {
        const frequency = counts.get(word) ?? 0;
        if (frequency === 0) continue;
        const n = documentFrequency.get(word) ?? 0;
        const idf = Math.log(1 + (documentCount - n + 0.5) / (n + 0.5));
        score += (idf * (frequency * (k1 + 1))) / (frequency + k1 * lengthNorm);
    }

    return score;
}
