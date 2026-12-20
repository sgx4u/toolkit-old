export type IsCuid2ArgumentsType = {
    /** The text this function reads. */
    text: string;
    /**
     * Expected length, counting every UTF-16 code unit. The first
     * character is still a lowercase letter. `NaN` and a negative number
     * become `0`, and a fraction is cut to a whole number.
     *
     * @defaultValue 24
     */
    length?: number;
};
