/**
 * How `isBase64` treats `=` padding.
 *
 * `"required"` means the text length is a multiple of 4 and any needed
 * padding is present. `"optional"` also accepts the same text with that
 * padding left off. Padding that is present must still be the right length.
 * `"none"` rejects padding, so it accepts only text with no `=`.
 */
export type Base64PaddingType = "required" | "optional" | "none";

export type IsBase64ArgumentsType = {
    /** The text this function reads. */
    text: string;
    /**
     * When `true`, the alphabet uses `-` and `_` instead of `+` and `/`.
     *
     * @defaultValue false
     */
    urlSafe?: boolean;
    /**
     * Whether padding must be present, may be present, or must be left off.
     *
     * @defaultValue `"optional"`
     */
    padding?: Base64PaddingType;
};
