import type { ColorInputType } from "../types/color.type.js";

export type BlendColorsArgumentsType = {
    /** The color drawn on top. It may be partly see-through. */
    foreground: ColorInputType;
    /** The color behind `foreground`. It has to be fully opaque. */
    background: ColorInputType;
};
