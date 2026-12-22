/** The arguments of `isGitIgnored`. */
export type IsGitIgnoredArgumentsType = {
    /**
     * The path to test, relative to the folder of the rules, with `/`
     * between its parts. A path that ends in `/` is a folder. Every other
     * path is a file.
     */
    path: string;
    /** The text of a `.gitignore` file, or its lines. */
    rules: string | readonly string[];
    /**
     * Whether letters match in either case, also inside `[...]`, as with
     * `core.ignorecase` in git.
     *
     * @defaultValue `false`
     */
    ignoreCase?: boolean;
};
