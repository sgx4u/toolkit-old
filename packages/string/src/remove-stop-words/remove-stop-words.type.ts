import type { LocaleType } from "../types/locale.type.js";

/** A bare string uses the English stop-word list. */
export type RemoveStopWordsArgumentsType = {
    /** The text whose stop words are removed. */
    text: string;
    /**
     * Language of the stop-word list. A tag `Intl` refuses uses English.
     * An unknown language removes nothing.
     *
     * @defaultValue `"en"`
     */
    locale?: LocaleType;
};
