/**
 * Only `%%`, `%s`, `%d`, `%i`, `%f`, `%j`, and numbered forms such as
 * `%1$s` are accepted. Width, precision and flags are rejected.
 */
export type FormatSprintfArgumentsType = {
    /** The template that contains `%` specifiers. */
    template: string;
    /**
     * Arguments consumed by unnumbered specifiers and selected by
     * numbered ones.
     */
    values: readonly unknown[];
};
