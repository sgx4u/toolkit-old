export type IsNanoIdArgumentsType = {
    /** The text this function reads. */
    text: string;
    /**
     * Expected number of Unicode code points. `NaN` and a negative number
     * become `0`, and a fraction is cut to a whole number.
     *
     * @defaultValue 21
     */
    length?: number;
    /**
     * Characters that may appear in the identifier.
     *
     * @defaultValue the 64-character NanoID alphabet `A-Za-z0-9_-`
     */
    alphabet?: string;
};
