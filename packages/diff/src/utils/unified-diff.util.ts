import type {
    UnifiedDiffFileType,
    UnifiedDiffHunkType,
    UnifiedDiffLineType,
} from "../parse-unified-diff/parse-unified-diff.type.js";

/** What the old and the new path of a file start with. */
type PathPrefixesType = readonly [old: string, new: string];

const standardPrefixes: PathPrefixesType = ["a/", "b/"];

/** What git writes for `a/` and `b/` with `diff.mnemonicPrefix`. */
const mnemonicPrefixes = ["c/", "i/", "o/", "w/"];

/**
 * Reads every file of a unified diff. A diff that starts with a `@@` line is
 * one file without paths. Text that is not a diff gives `[]`.
 */
export function readUnifiedDiff(text: string): UnifiedDiffFileType[] {
    const lines = splitDiffLines(text);
    const isOnlyHunks = lines.find((line) => line !== "")?.startsWith("@@");
    const isGitDiff = lines.some((line) => line.startsWith("diff --git "));
    const files: UnifiedDiffFileType[] = [];
    let current: UnifiedDiffFileType | undefined;
    let prefixes = standardPrefixes;
    let index = 0;
    while (index < lines.length) {
        const line = lines[index] as string;
        if (line.startsWith("diff --git ")) {
            if (current !== undefined) files.push(current);
            current = emptyFile();
            prefixes = readGitHeader(current, line.slice("diff --git ".length));
            index += 1;
            continue;
        }

        // A `--- ` line with no `+++ ` line after it names no file.
        const nextLine = lines[index + 1];
        if (line.startsWith("--- ") && nextLine?.startsWith("+++ ") === true) {
            if (current === undefined || current.hunks.length > 0) {
                if (current !== undefined) files.push(current);
                current = emptyFile();
                prefixes = standardPrefixes;
            }
            current.oldPath = readDiffPath(line.slice(4), prefixes[0]);
            current.newPath = readDiffPath(nextLine.slice(4), prefixes[1]);
            index += 2;
            continue;
        }

        // Inside a git diff this line belongs to the `diff --git` above it.
        const binaryFile = isGitDiff ? undefined : readBinaryFile(line);
        if (binaryFile !== undefined) {
            if (current !== undefined) files.push(current);
            files.push(binaryFile);
            current = undefined;
            index += 1;
            continue;
        }

        // The signature ends one mail; what follows is not part of the file.
        if (current !== undefined && isMailSignature(lines, index)) {
            files.push(current);
            current = undefined;
        }

        if (current === undefined) {
            if (isOnlyHunks === true && line.startsWith("@@")) {
                current = emptyFile();
            } else {
                index += 1;
                continue;
            }
        }

        if (readGitMeta(current, line)) {
            prefixes = keepRealPaths(current, prefixes);
            index += 1;
            continue;
        }

        if (line.startsWith("@@")) {
            const hunk = readHunk(lines, index);
            if (hunk === undefined) {
                current.brokenHunkIndex ??= current.hunks.length;
                break;
            }
            if (!hunk.isComplete) {
                current.brokenHunkIndex ??= current.hunks.length;
            }
            current.hunks.push(hunk.hunk);
            index = hunk.next;
            continue;
        }

        // A changed line outside a hunk is a part of the patch nothing reads.
        if (isChangedLine(lines, index) && current.isBinary !== true) {
            current.brokenHunkIndex ??= Math.max(0, current.hunks.length - 1);
        }
        index += 1;
    }

    if (current !== undefined) files.push(current);

    return files.filter(
        (file) =>
            file.hunks.length > 0 ||
            file.isBinary === true ||
            file.renameFrom !== undefined ||
            file.oldPath !== undefined ||
            file.newPath !== undefined,
    );
}

/**
 * Splits diff text on `\n`, dropping a final empty line. A `\r` stays in
 * the line unless every `\n` in the diff is part of a `\r\n` line end, in
 * which case that `\r` is the diff's own line end and is stripped.
 */
function splitDiffLines(text: string): string[] {
    const lines = text.split("\n");
    if (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
    if (!diffUsesCrlf(text)) return lines;

    return lines.map((line) =>
        line.endsWith("\r") ? line.slice(0, -1) : line,
    );
}

/** Whether every `\n` in `text` is the second half of a `\r\n` line end. */
function diffUsesCrlf(text: string): boolean {
    let sawNewline = false;
    for (let index = 0; index < text.length; index += 1) {
        if (text.charAt(index) !== "\n") continue;
        sawNewline = true;
        if (index === 0 || text.charAt(index - 1) !== "\r") return false;
    }

    return sawNewline;
}

/** A file with no paths and no hunks. */
function emptyFile(): UnifiedDiffFileType {
    return { oldPath: undefined, newPath: undefined, hunks: [] };
}

/** Reads `a/old b/new` from a `diff --git` line and gives the prefixes. */
function readGitHeader(
    file: UnifiedDiffFileType,
    rest: string,
): PathPrefixesType {
    const paths = splitGitPaths(rest);
    if (paths === undefined) return standardPrefixes;
    const oldPath = unquoteGitPath(paths[0]);
    const newPath = unquoteGitPath(paths[1]);
    const prefixes = findPathPrefixes(oldPath, newPath);
    file.oldPath = stripPrefix(oldPath, prefixes[0]);
    file.newPath = stripPrefix(newPath, prefixes[1]);

    return prefixes;
}

/** Splits the two paths of a `diff --git` line. */
function splitGitPaths(rest: string): [string, string] | undefined {
    // Git quotes each path on its own, so either side may be the quoted one.
    if (rest.startsWith('"')) {
        const first = readQuoted(rest, 0);
        if (first === undefined) return undefined;
        return [first.value, rest.slice(first.next + 1)];
    }
    const quote = rest.indexOf(' "');
    if (quote >= 0 && rest.endsWith('"')) {
        return [rest.slice(0, quote), rest.slice(quote + 1)];
    }

    const split =
        splitRepeatedPath(rest) ??
        splitGitHeaderPaths(rest) ??
        splitMnemonicPaths(rest);
    if (split !== undefined) return split;
    const space = rest.indexOf(" b/");
    if (space < 0) return undefined;

    return [rest.slice(0, space), rest.slice(space + 1)];
}

/** Splits one path written twice, as with `diff.noprefix`. */
function splitRepeatedPath(rest: string): [string, string] | undefined {
    const middle = (rest.length - 1) / 2;
    if (rest.charAt(middle) !== " ") return undefined;
    const path = rest.slice(0, middle);

    return path === rest.slice(middle + 1) ? [path, path] : undefined;
}

/**
 * Splits `a/<path> b/<path>`, where either side may be `/dev/null`, at the
 * last space that can start the second path. Plain string search keeps
 * it linear where a backtracking pattern is quadratic.
 */
function splitGitHeaderPaths(rest: string): [string, string] | undefined {
    const devNull = "/dev/null";
    if (rest.startsWith(`${devNull} `)) {
        const second = rest.slice(devNull.length + 1);
        if (second.startsWith("b/") || second === devNull) {
            return [devNull, second];
        }

        return undefined;
    }
    if (!rest.startsWith("a/")) return undefined;

    const nullSpace = rest.endsWith(` ${devNull}`)
        ? rest.length - devNull.length - 1
        : -1;
    const space = Math.max(rest.lastIndexOf(" b/"), nullSpace);
    if (space < 2) return undefined;

    return [rest.slice(0, space), rest.slice(space + 1)];
}

/** Splits two paths that start with prefixes of `diff.mnemonicPrefix`. */
function splitMnemonicPaths(rest: string): [string, string] | undefined {
    const first = rest.slice(0, 2);
    if (!mnemonicPrefixes.includes(first)) return undefined;
    const space = Math.max(
        ...mnemonicPrefixes
            .filter((prefix) => prefix !== first)
            .map((prefix) => rest.lastIndexOf(` ${prefix}`)),
    );
    if (space < 2) return undefined;

    return [rest.slice(0, space), rest.slice(space + 1)];
}

/** Reads a C-quoted git path starting at `start`. */
function readQuoted(
    text: string,
    start: number,
): { value: string; next: number } | undefined {
    if (text.charAt(start) !== '"') return undefined;
    let index = start + 1;
    let value = '"';
    while (index < text.length) {
        const character = text.charAt(index);
        value += character;
        index += 1;
        if (character === "\\" && index < text.length) {
            value += text.charAt(index);
            index += 1;
            continue;
        }
        if (character === '"') return { value, next: index };
    }

    return undefined;
}

/** Unquotes a git path when it is wrapped in quotes. */
function unquoteGitPath(path: string): string {
    if (!(path.startsWith('"') && path.endsWith('"'))) return path;
    let result = "";
    const body = path.slice(1, -1);
    const bytes: number[] = [];
    for (let index = 0; index < body.length; index += 1) {
        const character = body.charAt(index);
        if (character !== "\\") {
            result += decodeGitPathBytes(bytes);
            result += character;
            continue;
        }
        const next = body.charAt(index + 1);
        if (next >= "0" && next <= "7") {
            let octal = next;
            let consumed = 1;
            while (
                consumed < 3 &&
                body.charAt(index + 1 + consumed) >= "0" &&
                body.charAt(index + 1 + consumed) <= "7"
            ) {
                octal += body.charAt(index + 1 + consumed);
                consumed += 1;
            }
            bytes.push(Number.parseInt(octal, 8) & 0xff);
            index += consumed;
            continue;
        }
        result += decodeGitPathBytes(bytes);
        if (next === "n") result += "\n";
        else if (next === "t") result += "\t";
        else if (next === "r") result += "\r";
        else if (next === "\\" || next === '"') result += next;
        else result += next;
        index += 1;
    }
    result += decodeGitPathBytes(bytes);

    return result;
}

/** Decodes collected git path bytes as UTF-8 and clears `bytes`. */
function decodeGitPathBytes(bytes: number[]): string {
    if (bytes.length === 0) return "";
    const decoded = new TextDecoder("utf-8", { fatal: false }).decode(
        Uint8Array.from(bytes),
    );
    bytes.length = 0;

    return decoded;
}

/**
 * What the two paths of a `diff --git` line start with: nothing when both are
 * the same, a pair of `diff.mnemonicPrefix`, or else `a/` and `b/`.
 */
function findPathPrefixes(oldPath: string, newPath: string): PathPrefixesType {
    if (oldPath === newPath) return ["", ""];
    const first = oldPath.slice(0, 2);
    const second = newPath.slice(0, 2);
    const isMnemonicPair =
        first !== second &&
        mnemonicPrefixes.includes(first) &&
        mnemonicPrefixes.includes(second);

    return isMnemonicPair ? [first, second] : standardPrefixes;
}

/**
 * Undoes the removal of a prefix when a rename or copy line shows that it is
 * a folder of the path, and gives the prefixes that are left.
 */
function keepRealPaths(
    file: UnifiedDiffFileType,
    [oldPrefix, newPrefix]: PathPrefixesType,
): PathPrefixesType {
    const from = file.renameFrom ?? file.copyFrom;
    const to = file.renameTo ?? file.copyTo;
    if (oldPrefix !== "" && from === `${oldPrefix}${file.oldPath ?? ""}`) {
        file.oldPath = from;
        oldPrefix = "";
    }
    if (newPrefix !== "" && to === `${newPrefix}${file.newPath ?? ""}`) {
        file.newPath = to;
        newPrefix = "";
    }

    return [oldPrefix, newPrefix];
}

/** The file of a `Binary files <old> and <new> differ` line of `diff`. */
function readBinaryFile(line: string): UnifiedDiffFileType | undefined {
    const start = "Binary files ";
    const end = " differ";
    if (!line.startsWith(start) || !line.endsWith(end)) return undefined;
    const names = line.slice(start.length, -end.length).split(" and ");
    if (names.length < 2) return undefined;
    // A name may hold ` and `, and then both paths hold it as often.
    const middle = Math.floor(names.length / 2);

    return {
        oldPath: readDiffPath(names.slice(0, middle).join(" and "), "a/"),
        newPath: readDiffPath(names.slice(middle).join(" and "), "b/"),
        hunks: [],
        isBinary: true,
    };
}

/** Reads a `---` or `+++` path. */
function readDiffPath(raw: string, prefix: string): string | undefined {
    const tab = raw.indexOf("\t");
    const trimmed = (tab < 0 ? raw : raw.slice(0, tab)).trimEnd();
    const path = unquoteGitPath(trimmed);
    if (path === "/dev/null") return undefined;

    return stripPrefix(path, prefix);
}

/** Removes `prefix` when present. */
function stripPrefix(path: string, prefix: string): string {
    return path.startsWith(prefix) ? path.slice(prefix.length) : path;
}

/** Reads a git metadata line. Returns whether the line was consumed. */
function readGitMeta(file: UnifiedDiffFileType, line: string): boolean {
    if (line.startsWith("new file mode ")) {
        file.isNewFile = true;
        file.oldPath = undefined;
        file.newMode = line.slice("new file mode ".length);
        return true;
    }
    if (line.startsWith("deleted file mode ")) {
        file.isDeletedFile = true;
        file.newPath = undefined;
        file.oldMode = line.slice("deleted file mode ".length);
        return true;
    }
    if (line.startsWith("old mode ")) {
        file.oldMode = line.slice("old mode ".length);
        return true;
    }
    if (line.startsWith("new mode ")) {
        file.newMode = line.slice("new mode ".length);
        return true;
    }
    if (line.startsWith("rename from ")) {
        file.renameFrom = unquoteGitPath(line.slice("rename from ".length));
        return true;
    }
    if (line.startsWith("rename to ")) {
        file.renameTo = unquoteGitPath(line.slice("rename to ".length));
        return true;
    }
    if (
        line.startsWith("Binary files ") ||
        line === "GIT binary patch" ||
        line.startsWith("GIT binary patch")
    ) {
        file.isBinary = true;
        return true;
    }
    if (line.startsWith("copy from ")) {
        file.copyFrom = unquoteGitPath(line.slice("copy from ".length));
        return true;
    }
    if (line.startsWith("copy to ")) {
        file.copyTo = unquoteGitPath(line.slice("copy to ".length));
        return true;
    }
    if (
        line.startsWith("index ") ||
        line.startsWith("similarity index ") ||
        line.startsWith("dissimilarity index ")
    ) {
        return true;
    }

    return false;
}

/**
 * Reads one hunk starting at `start`, or `undefined` when its header cannot
 * be read. A hunk with more lines than its header states is read to its end.
 */
function readHunk(
    lines: readonly string[],
    start: number,
):
    | { hunk: UnifiedDiffHunkType; next: number; isComplete: boolean }
    | undefined {
    const header = lines[start] as string;
    const match = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(.*)$/u.exec(
        header,
    );
    if (match === null) return undefined;

    const hunk: UnifiedDiffHunkType = {
        oldStart: Number(match[1]),
        oldLines: match[2] === undefined ? 1 : Number(match[2]),
        newStart: Number(match[3]),
        newLines: match[4] === undefined ? 1 : Number(match[4]),
        heading: (match[5] ?? "").replace(/^ /u, ""),
        lines: [],
    };

    let index = start + 1;
    let oldSeen = 0;
    let newSeen = 0;
    while (index < lines.length) {
        const line = lines[index] as string;
        if (line === "\\ No newline at end of file") {
            const last = hunk.lines[hunk.lines.length - 1];
            if (last !== undefined) last.noNewlineAtEndOfFile = true;
            index += 1;
            continue;
        }
        // A blank context line often loses its leading space.
        const isBlankContext =
            line === "" && oldSeen < hunk.oldLines && newSeen < hunk.newLines;
        if (!isBlankContext && !isHunkLine(line)) break;
        // A removed line that starts with `-- ` reads `--- `, so it is a file
        // header only once the hunk needs no more old lines.
        if (oldSeen >= hunk.oldLines && isFileHeader(lines, index)) break;
        if (
            oldSeen >= hunk.oldLines &&
            newSeen >= hunk.newLines &&
            isMailSignature(lines, index)
        ) {
            break;
        }

        const marker = isBlankContext ? " " : line.charAt(0);
        const entry: UnifiedDiffLineType = {
            type:
                marker === " " ? "context" : marker === "+" ? "add" : "remove",
            text: line.slice(1),
        };
        hunk.lines.push(entry);
        if (entry.type !== "add") oldSeen += 1;
        if (entry.type !== "remove") newSeen += 1;
        index += 1;
    }

    const oldMissing = hunk.oldLines - oldSeen;
    const newMissing = hunk.newLines - newSeen;
    // Fewer lines than stated is a wrong header only when both sides miss the
    // same number and more of the diff follows. One short side means the patch
    // lost a changed line, and a short last hunk may be cut off.
    const isComplete =
        (oldMissing <= 0 && newMissing <= 0) ||
        (oldMissing === newMissing &&
            hunk.lines.some((line) => line.type !== "context") &&
            isSectionEnd(lines, index));

    return { hunk, next: index, isComplete };
}

/** Whether `line` starts with the marker of a context, added or removed line. */
function isHunkLine(line: string): boolean {
    return line.startsWith(" ") || line.startsWith("+") || line.startsWith("-");
}

/** Whether a `---` and `+++` pair that names a file starts at `index`. */
function isFileHeader(lines: readonly string[], index: number): boolean {
    return (
        (lines[index] as string).startsWith("--- ") &&
        lines[index + 1]?.startsWith("+++ ") === true &&
        !isHunkLine(lines[index + 2] ?? "")
    );
}

/** Whether the `-- ` that `git format-patch` writes last is at `index`. */
function isMailSignature(lines: readonly string[], index: number): boolean {
    return lines[index] === "-- " && !isHunkLine(lines[index + 1] ?? "");
}

/** Whether only empty lines come before the next hunk or file header. */
function isSectionEnd(lines: readonly string[], start: number): boolean {
    let index = start;
    while (lines[index] === "") index += 1;
    const line = lines[index];

    if (line === undefined) return false;

    return (
        line.startsWith("@@") ||
        line.startsWith("diff --git ") ||
        isFileHeader(lines, index)
    );
}

/** Whether the line at `index` looks like an added or removed line. */
function isChangedLine(lines: readonly string[], index: number): boolean {
    const line = lines[index] as string;

    return (
        (line.startsWith("+") || line.startsWith("-")) &&
        !isMailSignature(lines, index)
    );
}
