import type {
    FailureType,
    ResultType,
    SuccessType,
} from "../types/result.type.js";

/** The values of a list of results, in the same places. */
export type ResultValuesType<
    Results extends readonly ResultType<unknown, unknown>[],
> = {
    -readonly [Index in keyof Results]: Results[Index] extends infer Result
        ? Result extends SuccessType<infer Value>
            ? Value
            : never
        : never;
};

/** The errors a list of results can hold. */
export type ResultErrorType<
    Results extends readonly ResultType<unknown, unknown>[],
> =
    Extract<Results[number], FailureType<unknown>> extends FailureType<
        infer ErrorValue
    >
        ? ErrorValue
        : never;

/** The arguments of `combineResults`, when every error is wanted. */
export type CombineResultsArgumentsType<
    Results extends readonly ResultType<unknown, unknown>[],
> = {
    /** The results to combine. */
    results: Results;
    /**
     * Whether a failure holds the list of all errors instead of the first one.
     *
     * @defaultValue `false`
     */
    isCollectingErrors?: boolean;
};
