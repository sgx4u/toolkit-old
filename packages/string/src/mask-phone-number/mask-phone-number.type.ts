/**
 * Digits are masked. Separators stay where they are. A value with no
 * digits returns `undefined`.
 */
export type MaskPhoneNumberArgumentsType = {
    /** A phone number that may contain spaces, hyphens, plus signs or brackets. */
    text: string;
    /**
     * The mask text. The first grapheme replaces each masked digit.
     * An empty string is read as `"*"`.
     *
     * @defaultValue `"*"`
     */
    maskCharacter?: string;
    /**
     * Digits left visible at the end.
     *
     * When the value has fewer digits than this length, every digit stays
     * visible.
     *
     * @defaultValue 4
     */
    unmaskedEndLength?: number;
};
