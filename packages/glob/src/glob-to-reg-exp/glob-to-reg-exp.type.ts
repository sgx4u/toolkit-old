export type GlobToRegExpArgumentsType = {
    /** Glob to compile. `/` is the only separator. */
    pattern: string;
    /**
     * When `true`, `*` and `**` may match a segment that starts with `.`. They
     * never match a `.` or `..` segment.
     *
     * @defaultValue false
     */
    dot?: boolean;
    /**
     * When `true`, the expression uses the `i` flag.
     *
     * @defaultValue false
     */
    ignoreCase?: boolean;
};
