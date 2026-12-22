import type { LocaleType } from "../types/locale.type.js";

export type FormatCountArgumentsType = {
    /** The English noun to inflect. */
    text: string;
    /** How many things the phrase names. */
    count: number;
    /**
     * A language tag used to format the number. The noun is always
     * inflected with English rules. A tag `Intl` refuses is ignored.
     *
     * @defaultValue `"en"`
     */
    locale?: LocaleType;
};
