/** An error class to look for, or a test of each cause. */
export type FindCauseMatchType<Match> =
    | (abstract new (...arguments_: never[]) => Match & Error)
    | ((cause: unknown) => cause is Match)
    | ((cause: unknown) => boolean);

/** The arguments of `findCause`. */
export type FindCauseArgumentsType<Match> = {
    /** The error whose chain is searched, itself included. */
    error: unknown;
    /**
     * An error class, which a cause matches with `instanceof`, or a function
     * that answers `true` for the cause to return.
     */
    match: FindCauseMatchType<Match>;
};
