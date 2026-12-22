/** A run of one emphasis marker, such as `**`. */
export type DelimiterRunType = {
    /** Whether the run can end emphasis. */
    canClose: boolean;
    /** Whether the run can start emphasis. */
    canOpen: boolean;
    /** Index after the run. */
    end: number;
    /** Markers that are not paired yet. */
    left: number;
    /** Markers in the run. */
    length: number;
    /** `*`, `_` or `~`. */
    marker: string;
    /** Position of the run in the output parts. */
    part: number;
};
