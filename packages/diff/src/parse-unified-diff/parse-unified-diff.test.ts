import { describe, expect, it } from "vitest";
import { formatUnifiedDiff } from "../format-unified-diff/format-unified-diff.js";
import { parseUnifiedDiff } from "./parse-unified-diff.js";

describe("parseUnifiedDiff", () => {
    it("stays linear on long git headers and tab-filled paths", () => {
        // A `\r` the line keeps makes a backtracking pattern retry from
        // every ` b/` or tab, which took seconds before.
        const header = `diff --git a/ ${"b/ ".repeat(50_000)}\r`;
        const path = `--- a/x${"\t".repeat(100_000)}\r`;
        const started = performance.now();
        expect(parseUnifiedDiff(header)).toHaveLength(1);
        expect(parseUnifiedDiff(path)[0]?.oldPath).toBe("x");
        expect(performance.now() - started).toBeLessThan(1000);
    });

    it("reads a removed line that starts with two dashes", () => {
        const patch = [
            "diff --git a/query.sql b/query.sql",
            "index 4f26a2a..e181f6d 100644",
            "--- a/query.sql",
            "+++ b/query.sql",
            "@@ -1,2 +1,2 @@",
            "--- old comment",
            "+-- new comment",
            " SELECT 1;",
            "",
        ].join("\n");
        const files = parseUnifiedDiff(patch);
        expect(files).toHaveLength(1);
        expect(files[0]?.hunks[0]?.lines).toEqual([
            { type: "remove", text: "-- old comment" },
            { type: "add", text: "-- new comment" },
            { type: "context", text: "SELECT 1;" },
        ]);
    });

    it("reads formatUnifiedDiff output", () => {
        const patch = formatUnifiedDiff({ first: "a\nb\n", second: "a\nc\n" });
        const files = parseUnifiedDiff(patch);
        expect(files).toHaveLength(1);
        expect(files[0]?.oldPath).toBe("first");
        expect(files[0]?.newPath).toBe("second");
        expect(files[0]?.hunks[0]?.lines).toEqual([
            { type: "context", text: "a" },
            { type: "remove", text: "b" },
            { type: "add", text: "c" },
        ]);
    });

    it("reads git headers, renames, binary files and omitted counts", () => {
        const patch = [
            "diff --git a/old.txt b/new.txt",
            "similarity index 90%",
            "rename from old.txt",
            "rename to new.txt",
            "--- a/old.txt",
            "+++ b/new.txt",
            "@@ -1 +1 @@",
            "-a",
            "+b",
            "diff --git a/img.bin b/img.bin",
            "new file mode 100644",
            "Binary files /dev/null and b/img.bin differ",
            "",
        ].join("\n");
        const files = parseUnifiedDiff(patch);
        expect(files[0]?.renameFrom).toBe("old.txt");
        expect(files[0]?.renameTo).toBe("new.txt");
        expect(files[0]?.hunks[0]?.oldLines).toBe(1);
        expect(files[1]?.isBinary).toBe(true);
        expect(files[1]?.isNewFile).toBe(true);
    });

    it("returns an empty list for text that is not a diff", () => {
        expect(parseUnifiedDiff("hello")).toEqual([]);
        expect(parseUnifiedDiff("")).toEqual([]);
    });

    it("keeps a missing final newline on the line it follows", () => {
        const files = parseUnifiedDiff(
            "--- a\n+++ b\n@@ -1 +1 @@\n-a\n\\ No newline at end of file\n+b\n\\ No newline at end of file\n",
        );
        expect(files[0]?.hunks[0]?.lines[0]?.noNewlineAtEndOfFile).toBe(true);
        expect(files[0]?.hunks[0]?.lines[1]?.noNewlineAtEndOfFile).toBe(true);
    });

    it("decodes octal git path bytes as UTF-8", () => {
        const files = parseUnifiedDiff(
            'diff --git "a/utf8-\\346\\226\\207\\344\\273\\266.txt" "b/utf8-\\346\\226\\207\\344\\273\\266.txt"\n--- "a/utf8-\\346\\226\\207\\344\\273\\266.txt"\n+++ "b/utf8-\\346\\226\\207\\344\\273\\266.txt"\n@@ -1 +1 @@\n-a\n+b\n',
        );
        expect(files[0]?.oldPath).toBe("utf8-文件.txt");
        expect(files[0]?.newPath).toBe("utf8-文件.txt");
        expect(() =>
            parseUnifiedDiff(
                'diff --git "a/bad-\\377.txt" "b/bad-\\377.txt"\n--- "a/bad-\\377.txt"\n+++ "b/bad-\\377.txt"\n@@ -1 +1 @@\n-a\n+b\n',
            ),
        ).not.toThrow();
    });

    it("keeps a carriage return in the line text", () => {
        const files = parseUnifiedDiff(
            "--- first\n+++ second\n@@ -1 +1 @@\n-a\rb\rc\n+a\rX\rc\n",
        );
        expect(files[0]?.hunks[0]?.lines).toEqual([
            { type: "remove", text: "a\rb\rc" },
            { type: "add", text: "a\rX\rc" },
        ]);
    });

    it("reads a diff whose own lines end with CRLF", () => {
        const files = parseUnifiedDiff(
            "--- first\r\n+++ second\r\n@@ -1 +1 @@\r\n-a\r\n+b\r\n",
        );
        expect(files[0]?.hunks[0]?.lines).toEqual([
            { type: "remove", text: "a" },
            { type: "add", text: "b" },
        ]);
    });
});

describe("parseUnifiedDiff with a patch of hunks only", () => {
    it("reads one file without paths", () => {
        const files = parseUnifiedDiff("@@ -1 +1 @@\n-a\n+b\n");
        expect(files).toHaveLength(1);
        expect(files[0]?.oldPath).toBeUndefined();
        expect(files[0]?.hunks[0]?.lines).toHaveLength(2);
        expect(parseUnifiedDiff("note\n@@ -1 +1 @@\n-a\n+b\n")).toEqual([]);
        expect(parseUnifiedDiff("@@ @@\n")).toEqual([]);
    });
});

describe("parseUnifiedDiff paths of git diff", () => {
    const parse = (header: string, ...rest: string[]): unknown =>
        parseUnifiedDiff([`diff --git ${header}`, ...rest, ""].join("\n"))[0];

    it("has no path on the missing side of an added or deleted file", () => {
        expect(
            parse(
                "a/i.bin b/i.bin",
                "new file mode 100644",
                "Binary files /dev/null and b/i.bin differ",
            ),
        ).toMatchObject({ oldPath: undefined, newPath: "i.bin" });
        expect(parse("a/e b/e", "deleted file mode 100644")).toMatchObject({
            oldPath: "e",
            newPath: undefined,
        });
    });

    it.each([
        ['"a/caf\\303\\251.txt" b/cafe.txt', "café.txt", "cafe.txt"],
        ['a/cafe.txt "b/caf\\303\\251.txt"', "cafe.txt", "café.txt"],
    ])("reads one quoted path: %s", (header, oldPath, newPath) => {
        expect(parse(header, "rename from x", "rename to y")).toMatchObject({
            oldPath,
            newPath,
        });
    });
});
