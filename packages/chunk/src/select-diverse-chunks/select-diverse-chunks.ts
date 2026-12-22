import {
    cosineSimilarity,
    cosineSimilarityOfLengths,
    vectorLength,
} from "../utils/cosine-similarity.util.js";
import type {
    EmbeddedItemType,
    SelectDiverseChunksArgumentsType,
} from "./select-diverse-chunks.type.js";

/**
 * Picks up to `limit` items by maximal marginal relevance.
 *
 * Each pick is the remaining item with the highest
 * `relevanceWeight * similarity to the query − (1 − relevanceWeight) *
 * similarity to the nearest item already picked`. The first pick has no
 * neighbour yet, so it is the item most similar to the query, whatever the
 * weight, as in LangChain. A tie keeps
 * the earliest item. `relevanceWeight` 1 is relevance only. The result holds
 * the same item objects, in the order they were picked, which is the order
 * to put them in a prompt before `selectWithinTokenBudget`. An empty list or
 * a `limit` of 0 gives `[]`. The input is not changed.
 *
 * @returns The picked items, in the order they were picked.
 * @throws {@link RangeError} When `limit` is not a non-negative integer.
 * @throws {@link RangeError} When `relevanceWeight` is outside 0 to 1.
 * @throws {@link RangeError} When two embeddings have different lengths.
 * @example
 * selectDiverseChunks({
 *     items: [
 *         { text: "cats", embedding: [0.95, 0.3] },
 *         { text: "kittens", embedding: [0.9, 0.4] },
 *         { text: "rockets", embedding: [0.7, -0.7] },
 *     ],
 *     queryEmbedding: [1, 0],
 *     limit: 2,
 * }).map((item) => item.text)
 * // ["cats", "rockets"]
 * @see {@link selectWithinTokenBudget} Keeps ranked items that fit a token budget.
 * @see {@link chunkBySimilarity} Splits a document where neighbouring embeddings diverge.
 */
export function selectDiverseChunks<ItemType extends EmbeddedItemType>(
    arguments_: SelectDiverseChunksArgumentsType<ItemType>,
): ItemType[];
export function selectDiverseChunks<ItemType>(
    arguments_: SelectDiverseChunksArgumentsType<ItemType> & {
        getEmbedding: (item: ItemType) => ArrayLike<number>;
    },
): ItemType[];
export function selectDiverseChunks<ItemType>(
    arguments_: SelectDiverseChunksArgumentsType<ItemType>,
): ItemType[] {
    const {
        items,
        queryEmbedding,
        limit,
        relevanceWeight = 0.5,
        getEmbedding = readItemEmbedding,
    } = arguments_;
    assertLimit(limit);
    assertRelevanceWeight(relevanceWeight);
    if (items.length === 0 || limit === 0) return [];

    const embeddings = items.map((item) => getEmbedding(item));
    const querySimilarities = embeddings.map((embedding) =>
        cosineSimilarity("selectDiverseChunks", queryEmbedding, embedding),
    );
    const lengths = embeddings.map((embedding) => vectorLength(embedding));
    const nearestPicked = embeddings.map(() => Number.NEGATIVE_INFINITY);
    const pickedFlags = items.map(() => false);
    const picked: ItemType[] = [];
    const pickCount = Math.min(limit, items.length);

    for (let pick = 0; pick < pickCount; pick += 1) {
        let bestIndex = -1;
        let bestScore = Number.NEGATIVE_INFINITY;
        for (let index = 0; index < items.length; index += 1) {
            if (pickedFlags[index]) continue;
            const score =
                pick === 0
                    ? querySimilarities[index]!
                    : relevanceWeight * querySimilarities[index]! -
                      (1 - relevanceWeight) * nearestPicked[index]!;
            if (score > bestScore) {
                bestScore = score;
                bestIndex = index;
            }
        }

        pickedFlags[bestIndex] = true;
        picked.push(items[bestIndex]!);
        const pickedEmbedding = embeddings[bestIndex]!;
        const pickedLength = lengths[bestIndex]!;
        for (let index = 0; index < items.length; index += 1) {
            if (pickedFlags[index]) continue;
            const similarity = cosineSimilarityOfLengths(
                embeddings[index]!,
                pickedEmbedding,
                lengths[index]!,
                pickedLength,
            );
            if (similarity > nearestPicked[index]!) {
                nearestPicked[index] = similarity;
            }
        }
    }

    return picked;
}

/** Reads `embedding` from an item that carries one. */
function readItemEmbedding(item: unknown): ArrayLike<number> {
    return (item as EmbeddedItemType).embedding;
}

/**
 * Checks that a pick limit is a whole number of at least 0.
 *
 * @throws {@link RangeError} When `limit` is not a non-negative integer.
 */
function assertLimit(limit: number): void {
    if (!Number.isInteger(limit) || limit < 0) {
        throw new RangeError(
            `selectDiverseChunks: limit must be a non-negative integer, received ${limit}`,
        );
    }
}

/**
 * Checks that a relevance weight is from 0 to 1.
 *
 * @throws {@link RangeError} When `relevanceWeight` is outside 0 to 1.
 */
function assertRelevanceWeight(relevanceWeight: number): void {
    if (!(relevanceWeight >= 0 && relevanceWeight <= 1)) {
        throw new RangeError(
            `selectDiverseChunks: relevanceWeight must be from 0 to 1, received ${relevanceWeight}`,
        );
    }
}
