import type { LocaleType } from "@sgx4u/string-toolkit";

/** A bare string is checked against the built-in English list. */
export type FindProfanityArgumentsType = {
    /** The text to check. */
    text: string;
    /**
     * Language of the text. The built-in list is English only, so another
     * language is checked against `extraWords` alone. A tag `Intl` refuses
     * means English.
     *
     * @defaultValue `"en"`
     */
    locale?: LocaleType;
    /**
     * More words to find. Each entry is one word of letters and digits. An
     * entry with a space or punctuation, such as a hyphen, an apostrophe or
     * the full stop of `f.u`, or with `!`, `*`, `|` or `+` at its edge, as
     * in `C++` or `yahoo!`, is never found. Case and Latin accents are
     * ignored.
     *
     * @defaultValue `[]`
     */
    extraWords?: readonly string[];
    /**
     * Words to let through, such as a listed word that is fine in your app.
     * An entry covers that word only, so `"ass"` does not cover `"asses"`.
     *
     * @defaultValue `[]`
     */
    allowedWords?: readonly string[];
};

/** One offensive word in a text. */
export type ProfanityMatchType = {
    /**
     * The word that was found, in lower case: your `extraWords` entry as you
     * wrote it, or else the word of the built-in list.
     */
    word: string;
    /** Index in the text where the word starts. */
    start: number;
    /**
     * Index just past the word, so `text.slice(start, end)` is the word as
     * written.
     */
    end: number;
};
