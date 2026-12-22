import type { NumberSourceType } from "../types/number-source.type.js";

/**
 * How {@link findOutliers} decides that a value is an outlier: `"iqr"` uses
 * Tukey fences, `"z-score"` uses the sample standard deviation.
 */
export type OutlierMethodType = "iqr" | "z-score";

type FindOutliersIqrArgumentsType = {
    /**
     * `"iqr"` flags a value below `Q1 - threshold * IQR` or above
     * `Q3 + threshold * IQR`.
     *
     * @defaultValue `"iqr"`
     */
    method?: "iqr";
    /**
     * Tukey fence multiplier. A finite number of at least 0.
     *
     * @defaultValue `1.5`
     */
    threshold?: number;
};

type FindOutliersZScoreArgumentsType = {
    /**
     * `"z-score"` flags a value whose absolute distance from the mean, divided
     * by the sample standard deviation, is above `threshold`.
     */
    method: "z-score";
    /**
     * How many sample standard deviations from the mean a value must exceed.
     * A finite number of at least 0.
     *
     * @defaultValue `3`
     */
    threshold?: number;
};

/**
 * The numbers `findOutliers` reads, plus the method and its threshold.
 */
export type FindOutliersArgumentsType<Item> = NumberSourceType<Item> &
    (FindOutliersIqrArgumentsType | FindOutliersZScoreArgumentsType);
