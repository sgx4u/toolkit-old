export type SplitWordsArgumentsType = {
    /** The text to split. */
    text: string;
    /**
     * Merge a letter with a neighboring digit.
     *
     * @defaultValue false
     */
    mergeAmbiguousCharacters?: boolean;
};
