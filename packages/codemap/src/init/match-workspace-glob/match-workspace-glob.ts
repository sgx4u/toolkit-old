/**
 * Says whether a folder belongs to a workspace, by the globs package managers
 * use: `*` for one folder name, `**` for any depth, `{a,b}` for a choice, and a
 * leading `!` to leave folders out, whatever the order.
 */
export function matchWorkspaceGlob(
    folder: string,
    globs: readonly string[],
): boolean {
    const matches = (glob: string): boolean => toPattern(glob).test(folder);
    const excluded = globs.filter((glob) => glob.startsWith("!"));

    return (
        globs.some((glob) => !glob.startsWith("!") && matches(glob)) &&
        !excluded.some((glob) => matches(glob.slice(1)))
    );
}

const TOKENS: ReadonlyMap<string, string> = new Map([
    ["/**", "(?:/.+)?"],
    ["**/", "(?:.+/)?"],
    ["*", "[^/]*"],
    ["?", "[^/]"],
    ["{", "(?:"],
    [",", "|"],
    ["}", ")"],
]);

function toPattern(glob: string): RegExp {
    const source = glob
        .replace(/^\.\//u, "")
        .replace(/\/$/u, "")
        .split(/(\/\*\*(?=\/|$)|^\*\*\/|[*?{},])/u)
        .map((part) => TOKENS.get(part) ?? escapePattern(part))
        .join("");
    return new RegExp(`^${source}$`, "u");
}

function escapePattern(text: string): string {
    return text.replaceAll(/[$()+.[\\\]^|]/gu, "\\$&");
}
