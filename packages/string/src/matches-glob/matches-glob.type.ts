export type MatchesGlobArgumentsType = {
    /** Path to test. `/` is the only separator. */
    path: string;
    /**
     * One glob, or a list of globs. A list matches when any glob matches.
     */
    pattern: string | readonly string[];
    /**
     * When `true`, `*` and `**` may match a segment that starts with `.`.
     *
     * @defaultValue false
     */
    dot?: boolean;
    /**
     * When `true`, letters are compared without case.
     *
     * @defaultValue false
     */
    ignoreCase?: boolean;
};
