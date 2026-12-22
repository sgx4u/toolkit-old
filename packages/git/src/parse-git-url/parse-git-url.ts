import type { GitUrlType } from "./parse-git-url.type.js";

/** The protocol each accepted URL scheme stands for. */
const protocols = new Map<string, GitUrlType["protocol"]>([
    ["https:", "https"],
    ["http:", "http"],
    ["ssh:", "ssh"],
    ["git:", "git"],
    ["git+https:", "https"],
    ["git+http:", "http"],
    ["git+ssh:", "ssh"],
]);

/**
 * Reads the URL of a remote git repository into its host, owner and name.
 *
 * It reads `https`, `http`, `ssh` and `git` URLs, the same with `git+` in
 * front of `https`, `http` or `ssh`, and the scp form
 * `git@host:owner/name.git`. Spaces around the text, a `/` at the end,
 * `.git`, a query and a `#` part of a URL are dropped. A path is kept as
 * the URL encodes it, so a space in a URL is `%20`.
 *
 * A password is never returned. A token written as the user name, as in
 * `https://token@host/owner/name`, is returned as `user`. The scp form
 * needs a user name or a `.` in the host, so a Windows path such as
 * `C:\code` and a package.json value such as `github:owner/name` or
 * `workspace:*` are not read as a host. With no user name, text with an `@`
 * in the first part of its path is `undefined` too. A local path, a `file` URL, another
 * scheme and a URL with no host or no path give `undefined`. Nothing
 * throws.
 *
 * @returns The parts, or `undefined` when the text is not such a URL.
 * @example
 * parseGitUrl("git@github.com:sgx4u/toolkit.git")
 * // { protocol: "ssh", host: "github.com", port: undefined, user: "git", owner: "sgx4u", name: "toolkit", path: "sgx4u/toolkit" }
 * parseGitUrl("https://gitlab.com/group/subgroup/app")?.owner // "group/subgroup"
 * parseGitUrl("../toolkit") // undefined
 */
export function parseGitUrl(url: string): GitUrlType | undefined {
    const text = url.trim();

    return text.includes("://") ? readSchemeUrl(text) : readScpUrl(text);
}

/** The parts of a URL that starts with a scheme. */
function readSchemeUrl(text: string): GitUrlType | undefined {
    let url: URL;
    try {
        url = new URL(text);
    } catch {
        return undefined;
    }
    const protocol = protocols.get(url.protocol);
    if (protocol === undefined) return undefined;

    return buildGitUrl({
        protocol,
        host: url.hostname,
        port: url.port === "" ? undefined : Number(url.port),
        user: url.username === "" ? undefined : url.username,
        path: url.pathname,
    });
}

/** The parts of the scp form, `user@host:path`. */
function readScpUrl(text: string): GitUrlType | undefined {
    const match =
        /^(?:([^\s/:@\\]+)@)?(\[[\dA-Fa-f:.]+\]|[^\s/:@\\[\]]+):([^\s\\][^\\]*)$/u.exec(
            text,
        );
    if (match === null) return undefined;
    const [, user, host = "", path = ""] = match;
    // Without a user, an `@` in the first part is most likely a password.
    const [first = ""] = path.split("/", 1);
    if (user === undefined && (!host.includes(".") || first.includes("@"))) {
        return undefined;
    }

    return buildGitUrl({
        protocol: "ssh",
        host,
        port: undefined,
        user,
        path,
    });
}

/** The result for the parts of a URL, when it has a host and a path. */
function buildGitUrl({
    protocol,
    host,
    port,
    user,
    path,
}: Omit<GitUrlType, "owner" | "name">): GitUrlType | undefined {
    const parts = path.split("/").filter((part) => part !== "");
    const last = parts.pop();
    if (host === "" || last === undefined) return undefined;
    const name = last.endsWith(".git") ? last.slice(0, -4) : last;
    // `owner/repository/.git` names the folder before `.git`.
    const repository = name === "" ? parts.pop() : name;
    if (repository === undefined) return undefined;

    return {
        protocol,
        host: host.toLowerCase(),
        port,
        user,
        owner: parts.length === 0 ? undefined : parts.join("/"),
        name: repository,
        path: [...parts, repository].join("/"),
    };
}
