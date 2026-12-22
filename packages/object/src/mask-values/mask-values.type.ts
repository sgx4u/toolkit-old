import type { ObjectPathType } from "../types/object-path.type.js";

/** The arguments of `maskValues`. */
export type MaskValuesArgumentsType<Source extends object> = {
    /** The object or array to copy. */
    object: Source;
    /**
     * Key names to mask wherever they appear. The match is exact.
     *
     * @defaultValue `[]`
     */
    keys?: readonly string[];
    /**
     * Paths to mask.
     *
     * @defaultValue `[]`
     */
    paths?: readonly ObjectPathType[];
    /**
     * What replaces a masked value.
     *
     * @defaultValue `"***"`
     */
    mask?: string;
};
