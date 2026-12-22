import { estimateTokenCount } from "../estimate-token-count/estimate-token-count.js";
import { assertMaxTokens } from "../utils/chunk-options.util.js";
import { cosineSimilarity } from "../utils/cosine-similarity.util.js";
import type {
    ChunkBySimilarityArgumentsType,
    SimilarityChunkType,
    SimilaritySegmentType,
} from "./chunk-by-similarity.type.js";

/**
 * Splits embedded sentences or paragraphs into chunks of similar neighbours.
 *
 * The caller splits a document into sentences or paragraphs with any sentence
 * splitter and embeds each piece with any model. This function needs no model
 * of its own. It compares each pair of neighbours by cosine similarity and
 * starts a new chunk at a breakpoint. With `threshold`, a breakpoint is a
 * pair whose similarity is below that value. Otherwise a breakpoint is a pair
 * whose distance (`1` minus the similarity) is above the `percentile` of every
 * neighbour distance, 95 by default. With `maxTokens`, a chunk that would
 * pass the limit is also cut between segments, as late as possible. A single
 * segment over the limit throws `RangeError`. Each chunk's `text` is its
 * segments joined with `separator`. `start` and `end` are indexes of
 * segments, and `end` is exclusive. `tokenCount` is present when tokens are
 * counted. An empty list gives `[]`. The input is not changed.
 *
 * @returns The chunks, in the order of the document.
 * @throws {@link RangeError} When `maxTokens` is passed and is not a positive integer.
 * @throws {@link RangeError} When `threshold` is passed and is not from -1 to 1.
 * @throws {@link RangeError} When `percentile` is not from 0 to 100.
 * @throws {@link RangeError} When two embeddings have different lengths.
 * @throws {@link RangeError} When a segment alone counts more than `maxTokens`.
 * @example
 * chunkBySimilarity({
 *     segments: [
 *         { text: "Cats sit.", embedding: [1, 0] },
 *         { text: "Cats sleep.", embedding: [1, 0] },
 *         { text: "Rockets fly.", embedding: [0, 1] },
 *     ],
 *     threshold: 0.5,
 * }).map((chunk) => chunk.text)
 * // ["Cats sit. Cats sleep.", "Rockets fly."]
 * @see {@link selectDiverseChunks} Picks items that match a query and differ from each other.
 * @see {@link chunkMessages} Splits a chat history between messages, with the same `start` and `end`.
 * @see {@link chunkText} Splits a plain text into chunks that fit a token limit.
 * @see {@link estimateTokenCount} The token counter used when tokens are counted and `countTokens` is not passed.
 */
export function chunkBySimilarity({
    segments,
    maxTokens,
    countTokens,
    threshold,
    percentile = 95,
    separator = " ",
}: ChunkBySimilarityArgumentsType): SimilarityChunkType[] {
    if (maxTokens !== undefined) {
        assertMaxTokens("chunkBySimilarity", maxTokens);
    }
    if (threshold !== undefined) {
        assertThreshold(threshold);
    } else {
        assertPercentile(percentile);
    }
    if (segments.length === 0) return [];

    const shouldCountTokens =
        maxTokens !== undefined || countTokens !== undefined;
    const resolvedCountTokens = countTokens ?? estimateTokenCount;
    const breakpoints = listBreakpoints(segments, threshold, percentile);
    const chunks: SimilarityChunkType[] = [];
    let start = 0;

    while (start < segments.length) {
        const groupEnd = findGroupEnd(breakpoints, start, segments.length);
        const end =
            maxTokens === undefined
                ? groupEnd
                : findLastFit(start, groupEnd, (candidate) => {
                      const text = joinSegments(
                          segments,
                          start,
                          candidate,
                          separator,
                      );

                      return resolvedCountTokens(text) <= maxTokens;
                  });
        if (maxTokens !== undefined && end === start) {
            throw new RangeError(
                `chunkBySimilarity: maxTokens must be at least the token count of the segment at index ${start}, received ${maxTokens}`,
            );
        }

        chunks.push(
            createChunk({
                segments,
                start,
                end,
                separator,
                countTokens: shouldCountTokens
                    ? resolvedCountTokens
                    : undefined,
            }),
        );
        start = end;
    }

    return chunks;
}

/**
 * Marks a breakpoint after each segment whose neighbour starts a new chunk.
 */
function listBreakpoints(
    segments: readonly SimilaritySegmentType[],
    threshold: number | undefined,
    percentile: number,
): boolean[] {
    const breakpoints = Array.from(
        { length: Math.max(segments.length - 1, 0) },
        () => false,
    );
    if (segments.length < 2) return breakpoints;

    const similarities: number[] = [];
    for (let index = 0; index < segments.length - 1; index += 1) {
        similarities.push(
            cosineSimilarity(
                "chunkBySimilarity",
                segments[index]!.embedding,
                segments[index + 1]!.embedding,
            ),
        );
    }

    if (threshold !== undefined) {
        for (let index = 0; index < similarities.length; index += 1) {
            breakpoints[index] = similarities[index]! < threshold;
        }

        return breakpoints;
    }

    const distances = similarities.map((similarity) => 1 - similarity);
    const cutoff = percentileOf(distances, percentile);
    for (let index = 0; index < distances.length; index += 1) {
        breakpoints[index] = distances[index]! > cutoff;
    }

    return breakpoints;
}

/**
 * The exclusive end of the run of segments that starts at `start` and has no
 * breakpoint inside it.
 */
function findGroupEnd(
    breakpoints: readonly boolean[],
    start: number,
    segmentCount: number,
): number {
    let end = start + 1;
    while (end < segmentCount && !breakpoints[end - 1]) {
        end += 1;
    }

    return end;
}

/**
 * The largest number above `from` and up to `limit` that `fits`, or `from`
 * when `from + 1` does not. The step doubles until a try fails and then
 * halves, so a long run is not counted again for every segment.
 */
function findLastFit(
    from: number,
    limit: number,
    fits: (candidate: number) => boolean,
): number {
    let fitting = from;
    let step = 1;
    while (fitting + step <= limit && fits(fitting + step)) {
        fitting += step;
        step *= 2;
    }
    while (step > 1) {
        step /= 2;
        if (fitting + step <= limit && fits(fitting + step)) fitting += step;
    }

    return fitting;
}

/** Joins the texts of segments from `start` up to, not including, `end`. */
function joinSegments(
    segments: readonly SimilaritySegmentType[],
    start: number,
    end: number,
    separator: string,
): string {
    const texts: string[] = [];
    for (let index = start; index < end; index += 1) {
        texts.push(segments[index]!.text);
    }

    return texts.join(separator);
}

/** Makes the chunk of a span of segments. */
function createChunk({
    segments,
    start,
    end,
    separator,
    countTokens,
}: {
    segments: readonly SimilaritySegmentType[];
    start: number;
    end: number;
    separator: string;
    countTokens: ((text: string) => number) | undefined;
}): SimilarityChunkType {
    const chunkSegments = segments.slice(start, end);
    const text = joinSegments(segments, start, end, separator);
    const chunk: SimilarityChunkType = {
        text,
        segments: chunkSegments,
        start,
        end,
    };
    if (countTokens !== undefined) {
        chunk.tokenCount = countTokens(text);
    }

    return chunk;
}

/**
 * The value at `percentile` of `values`, with linear interpolation between
 * the two nearest ranks, as a percentile of distances is usually read.
 */
function percentileOf(values: readonly number[], percentile: number): number {
    const sorted = [...values].sort((left, right) => left - right);
    if (sorted.length === 1) return sorted[0]!;

    const rank = ((sorted.length - 1) * percentile) / 100;
    const lower = Math.floor(rank);
    const upper = Math.ceil(rank);
    const weight = rank - lower;

    return sorted[lower]! * (1 - weight) + sorted[upper]! * weight;
}

/**
 * Checks that a similarity threshold is from -1 to 1.
 *
 * @throws {@link RangeError} When `threshold` is outside -1 to 1.
 */
function assertThreshold(threshold: number): void {
    if (!(threshold >= -1 && threshold <= 1)) {
        throw new RangeError(
            `chunkBySimilarity: threshold must be from -1 to 1, received ${threshold}`,
        );
    }
}

/**
 * Checks that a percentile is from 0 to 100.
 *
 * @throws {@link RangeError} When `percentile` is outside 0 to 100.
 */
function assertPercentile(percentile: number): void {
    if (!(percentile >= 0 && percentile <= 100)) {
        throw new RangeError(
            `chunkBySimilarity: percentile must be from 0 to 100, received ${percentile}`,
        );
    }
}
