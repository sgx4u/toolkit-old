/**
 * Whether a path in an archive stays inside the folder it is unpacked into and
 * means the same on every system: no empty, `.` or `..` part, so no leading
 * slash, and no backslash, drive letter or null character.
 */
export function isSafePath(path: string): boolean {
    if (path.includes("\\") || path.includes("\0")) return false;
    if (/^[a-z]:/i.test(path)) return false;

    return path
        .split("/")
        .every((part) => part !== "" && part !== "." && part !== "..");
}
