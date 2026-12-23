import type { VectorType } from "../types/vector.type.js";

/** Arguments for {@link deduplicateBySimilarity}. */
export type DeduplicateBySimilarityArgumentsType<Item> = {
    /** The items, the ones to keep first. */
    items: readonly Item[];
    /** Returns the vector of an item, all of one length. */
    getVector: (item: Item) => VectorType;
    /**
     * The cosine similarity from which two items count as the same. Models
     * differ, so measure it on your own data; near-copies often score above
     * `0.95`.
     */
    minimumScore: number;
};
