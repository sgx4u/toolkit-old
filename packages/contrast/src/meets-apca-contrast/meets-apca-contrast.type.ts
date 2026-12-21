import type { ColorPairType } from "../types/color.type.js";

/**
 * A named APCA Bronze Simple use. The named uses are the published simple
 * levels Lc 90, 75, 60, 45, 30 and 15.
 */
export type ApcaContrastUsageType =
    | "body-text-preferred"
    | "body-text"
    | "content-text"
    | "large-text"
    | "spot-text"
    | "non-text";

/** The colors to compare, and the APCA use or Lc threshold to hold them to. */
export type MeetsApcaContrastArgumentsType = ColorPairType & {
    /**
     * The named use. `"body-text-preferred"` is Lc 90, the preferred level
     * for fluent text and columns of body text. `"body-text"` is Lc 75, the
     * Bronze Simple minimum for body text. `"content-text"` is Lc 60, the
     * minimum for other content text. `"large-text"` is Lc 45, the minimum
     * for large fluent text such as headlines. `"spot-text"` is Lc 30, the
     * absolute minimum for any text. `"non-text"` is Lc 15, the absolute
     * minimum for discernible non-text. Ignored when `threshold` is given.
     *
     * @defaultValue "body-text"
     */
    usage?: ApcaContrastUsageType;

    /**
     * A plain Lc threshold. When given, it is used instead of `usage`.
     */
    threshold?: number;
};
