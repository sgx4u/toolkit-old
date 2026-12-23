import { retry } from "@sgx4u/async-toolkit";
import { batchByTokens } from "@sgx4u/chunk-toolkit";
import type { VectorType } from "../types/vector.type.js";
import { assertCount } from "../utils/assert.util.js";
import { assertOneLength, assertVectorCount } from "../utils/embed.util.js";
import type { EmbedInBatchesArgumentsType } from "./embed-in-batches.type.js";

/**
 * Embeds many texts with your `embed` function, a batch at a time, and returns
 * the vectors in the order of the texts.
 *
 * The texts are cut in order into batches within `maxItems` and `maxTokens`,
 * and at most `concurrency` of them are embedded at once. When a batch fails
 * its last try, no further batch starts, the signal of the running calls
 * aborts, and the call rejects with that error. No texts give `[]` and no call.
 * The texts are not mutated.
 *
 * @returns One vector for each text, as `embed` gave them.
 * @throws {@link RangeError} As a rejection, when `maxItems`, `concurrency` or `maximumAttempts` is not a positive integer or `Infinity`, `maxTokens` is not a positive integer, a text alone has more tokens than `maxTokens`, `embed` does not return one vector for each text, or the vectors have different lengths.
 * @throws As a rejection, the error of `embed` or the reason of `signal`.
 * @example
 * await embedInBatches({
 *     texts: ["a", "bb", "ccc"],
 *     embed: async (texts) => texts.map((text) => [text.length]),
 *     maxItems: 2,
 * })
 * // [[1], [2], [3]]
 * @see {@link createEmbeddingCache} Skips the texts embedded before.
 */
export async function embedInBatches<Vector extends VectorType>({
    texts,
    embed,
    maxItems = 96,
    maxTokens,
    countTokens,
    concurrency = 4,
    maximumAttempts = 1,
    signal,
}: EmbedInBatchesArgumentsType<Vector>): Promise<Vector[]> {
    for (const [name, value] of Object.entries({
        maxItems,
        concurrency,
        maximumAttempts,
    })) {
        assertCount({ functionName: "embedInBatches", name, value });
    }
    signal?.throwIfAborted();
    const batches = cutBatches(texts, maxItems, maxTokens, countTokens);

    const failure = new AbortController();
    const stop =
        signal === undefined
            ? failure.signal
            : AbortSignal.any([signal, failure.signal]);
    const results: (readonly Vector[])[] = new Array(batches.length);
    let next = 0;

    /** Embeds one batch after another until none is left. */
    async function work(): Promise<void> {
        while (next < batches.length) {
            stop.throwIfAborted();
            const at = next++;
            const batch = batches[at]!;
            try {
                const vectors = await retry({
                    run: () => embed(batch.slice(), { signal: stop }),
                    maximumAttempts,
                    signal: stop,
                });
                assertVectorCount("embedInBatches", vectors, batch);
                results[at] = vectors;
            } catch (error) {
                failure.abort(error);
                throw error;
            }
        }
    }

    const workers = Math.min(concurrency, batches.length);
    await Promise.all(Array.from({ length: workers }, work));

    const vectors = results.flatMap((batch) => batch);
    assertOneLength("embedInBatches", vectors);

    return vectors;
}

/**
 * The texts cut into batches, in order.
 *
 * @throws {@link RangeError} When a limit is not usable.
 */
function cutBatches(
    texts: readonly string[],
    maxItems: number,
    maxTokens: number | undefined,
    countTokens: ((text: string) => number) | undefined,
): string[][] {
    if (maxTokens !== undefined) {
        if (!Number.isInteger(maxTokens) || maxTokens < 1) {
            throw new RangeError(
                `embedInBatches: maxTokens must be a positive integer, received ${maxTokens}`,
            );
        }

        try {
            return batchByTokens({
                items: texts,
                maxTokens,
                toText: (text) => text,
                ...(maxItems === Number.POSITIVE_INFINITY ? {} : { maxItems }),
                ...(countTokens === undefined ? {} : { countTokens }),
            });
        } catch (error) {
            throw toOwnError(error);
        }
    }

    const size = Math.min(maxItems, texts.length);
    const batches: string[][] = [];
    for (let start = 0; start < texts.length; start += size) {
        batches.push(texts.slice(start, start + size));
    }

    return batches;
}

/** An error of `batchByTokens` under the name of the function you called. */
function toOwnError(error: unknown): unknown {
    const prefix = "batchByTokens: ";
    if (!(error instanceof RangeError) || !error.message.startsWith(prefix)) {
        return error;
    }

    return new RangeError(
        `embedInBatches: ${error.message.slice(prefix.length)}`,
        { cause: error },
    );
}
