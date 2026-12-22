import type { CaseNameType } from "../types/case-name.type.js";
import type { LocaleType } from "../types/locale.type.js";
import type { TitleCaseStyleType } from "../types/title-case-style.type.js";

export type ConvertCaseArgumentsType = {
    /** The text to convert. */
    text: string;
    /** The case to convert to. */
    case: CaseNameType;
    /**
     * A language tag such as `"tr"` or `"en-GB"`, or a list of them.
     * A malformed tag is ignored and the locale-independent rules apply.
     */
    locale?: LocaleType;
    /**
     * When `true`, an acronym such as `ID` stays uppercase in camel, pascal,
     * train, and pascal-snake.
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
    /**
     * Title-case style. Used when `case` is `"title"`.
     *
     * @defaultValue "capitalize-every-word"
     */
    style?: TitleCaseStyleType;
    /**
     * Title-case small words. Used when `case` is `"title"`.
     *
     * @defaultValue The small-word list for `style`.
     */
    smallWords?: readonly string[];
};
