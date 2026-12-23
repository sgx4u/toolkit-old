/** A language guess for a text. */
export type DetectLanguageResultType = {
    /**
     * How far the score of the guess is ahead of the next language, above 0
     * and at most 1. Two close languages, such as Danish and Norwegian, give a low
     * value also when the guess is right. A script that names one language
     * gives `1`.
     */
    confidence: number;
    /** BCP 47 tag of the language, without a script or a region. */
    language: string;
};
