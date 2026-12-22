import type { LocaleType } from "../types/locale.type.js";

export type ToPascalSnakeCaseArgumentsType = {
    /** The text to convert. */
    text: string;
    /**
     * A language tag such as `"tr"` or `"en-GB"`, or a list of them.
     * A malformed tag is ignored and the locale-independent rules apply.
     */
    locale?: LocaleType;
    /**
     * When `true`, an acronym such as `ID` stays uppercase.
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
