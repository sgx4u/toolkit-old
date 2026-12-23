import type { DistanceUnitType } from "../types/geo.type.js";

/** Arguments of {@link convertDistance}. */
export type ConvertDistanceArgumentsType = {
    /** The length to convert, written in `from`. Any finite number. */
    distance: number;
    /** Unit the length is written in. */
    from: DistanceUnitType;
    /** Unit to write it in. */
    to: DistanceUnitType;
};
