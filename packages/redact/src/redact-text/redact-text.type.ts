import type {
    RedactionDetectorType,
    RedactionFindingType,
    RedactionKindType,
    RedactionVaultType,
} from "../types/redaction.type.js";

export type RedactTextArgumentsType = {
    /** The text to scan. */
    text: string;
    /**
     * The built-in kinds to find. An empty list finds none of them.
     *
     * @defaultValue every built-in kind
     */
    kinds?: RedactionKindType[];
    /**
     * Finders of more kinds of value.
     *
     * @defaultValue `[]`
     */
    detectors?: RedactionDetectorType[];
    /**
     * ISO 3166-1 alpha-2 codes of the countries whose phone numbers are also
     * found without `+`, such as `["IN", "US"]`.
     *
     * @defaultValue `[]`, so only numbers written with `+` are found
     */
    phoneCountries?: string[];
    /**
     * The text written in place of each value, or a function given the kind
     * and the value. With it, nothing is added to the vault, so
     * `restoreText` cannot put the values back.
     *
     * @defaultValue a numbered placeholder such as `[EMAIL_1]`
     */
    replacement?: string | ((kind: string, value: string) => string);
    /**
     * The vault of an earlier call, so that its values keep their
     * placeholders and numbering goes on. It is copied, not changed.
     *
     * @defaultValue `{}`
     */
    vault?: RedactionVaultType;
};

/** The redacted text, the values taken out of it and where they were. */
export type RedactTextResultType = {
    /** The text with each value replaced. */
    text: string;
    /** Placeholder to original value, including the vault passed in. */
    vault: RedactionVaultType;
    /** One entry for each replaced value, left to right. */
    findings: RedactionFindingType[];
};
