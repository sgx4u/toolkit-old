import type { LocaleType } from "../types/locale.type.js";

export type ToConstantCaseArgumentsType = {
    /** The text to convert. */
    text: string;
    /**
     * A language tag such as `"tr"` or `"en-GB"`, or a list of them.
     * A malformed tag is ignored and the locale-independent rules apply.
     */
    locale?: LocaleType;
    /**
     * When `true`, an acronym stays as consecutive uppercase letters before
     * the words are upper-cased, which does not change constant case.
     *
     * @defaultValue false
     */
    keepConsecutiveUppercase?: boolean;
    /**
     * When `true`, a letter and a neighboring digit stay in one word.
     *
     * @defaultValue false
     */
    mergeAmbiguousCharacters?: boolean;
};
