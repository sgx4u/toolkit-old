/** The size of the palette `createCategoricalPalette` makes, and its look. */
export type CreateCategoricalPaletteArgumentsType = {
    /**
     * How many colors to make: a whole number from 0 to 10,000. Any other
     * value leaves the call without an answer.
     */
    count: number;

    /**
     * The OKLCH lightness of every color, from 0 to 1. About 0.65 reads on
     * light and dark backgrounds.
     *
     * @defaultValue 0.65
     */
    lightness?: number;

    /**
     * The OKLCH chroma of every color, from 0. A hue that cannot reach it in
     * sRGB is less vivid.
     *
     * @defaultValue 0.15
     */
    chroma?: number;

    /**
     * The OKLCH hue of the first color, in degrees.
     *
     * @defaultValue 250
     */
    hue?: number;
};
