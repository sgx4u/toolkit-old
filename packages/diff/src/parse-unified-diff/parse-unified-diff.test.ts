import { describe, expect, it } from "vitest";
import { formatUnifiedDiff } from "../format-unified-diff/format-unified-diff.js";
import { parseUnifiedDiff } from "./parse-unified-diff.js";

describe("parseUnifiedDiff", () => {
    it("stays linear on long git headers and tab-filled paths", () => {
        // A `\r` the line keeps makes a backtracking pattern retry from
        // every ` b/` or tab, which took seconds before.
        const header = `diff --git a/ ${"b/ ".repeat(50_000)}\r`;
        const path = `--- a/x${"\t".repeat(100_000)}\r\n+++ b/x\n`;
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
        expect(parse(header, "similarity index 90%")).toMatchObject({
            oldPath,
            newPath,
        });
    });
});

describe("parseUnifiedDiff with binary files of diff -ru", () => {
    const text =
        "diff -ru old/a new/a\n--- old/a\n+++ new/a\n@@ -1 +1 @@\n-a\n+b\n";
    const binary = "Binary files old/x and y.bin and new/x and y.bin differ\n";

    it.each([
        ["before", binary + text, 0],
        ["after", text + binary, 1],
        ["between", text + binary + text, 1],
    ])("lists one %s the text files", (_name, patch, position) => {
        const files = parseUnifiedDiff(patch);
        expect(files[position]).toEqual({
            oldPath: "old/x and y.bin",
            newPath: "new/x and y.bin",
            hunks: [],
            isBinary: true,
        });
        expect(files.filter((file) => file.isBinary === true)).toHaveLength(1);
    });
});

describe("parseUnifiedDiff paths with other git prefixes", () => {
    const modes = "old mode 100644\nnew mode 100755\n";

    it.each([
        ["a/x a/x", "a/x", "a/x"],
        ["c/y c/y", "c/y", "c/y"],
        ["e e", "e", "e"],
        ["my file my file", "my file", "my file"],
        ["c/a/x i/a/x", "a/x", "a/x"],
        ["i/w/x w/w/x", "w/x", "w/x"],
        ["w/x o/x", "x", "x"],
    ])("reads `%s`", (header, oldPath, newPath) => {
        const [file] = parseUnifiedDiff(`diff --git ${header}\n${modes}`);
        expect(file).toMatchObject({ oldPath, newPath });
    });

    it("strips them on the --- and +++ lines of the same file", () => {
        const [file] = parseUnifiedDiff(
            "diff --git c/x w/x\n--- c/x\n+++ w/x\n@@ -1 +1 @@\n-a\n+b\n",
        );
        expect(file).toMatchObject({ oldPath: "x", newPath: "x" });
    });

    it("keeps real folders of a diff that git did not write", () => {
        const [file] = parseUnifiedDiff(
            "--- c/x\n+++ w/x\n@@ -1 +1 @@\n-a\n+b\n",
        );
        expect(file).toMatchObject({ oldPath: "c/x", newPath: "w/x" });
    });

    it("keeps real folders of a rename without prefixes", () => {
        const [file] = parseUnifiedDiff(
            "diff --git c/x w/y\nrename from c/x\nrename to w/y\n--- c/x\n+++ w/y\n@@ -1 +1 @@\n-a\n+b\n",
        );
        expect(file).toMatchObject({ oldPath: "c/x", newPath: "w/y" });
    });
});

describe("parseUnifiedDiff with the output of git", () => {
    const hunk = "@@ -1 +1 @@\n-a\n+b\n";
    const file = `diff --git a/x b/x\n--- a/x\n+++ b/x\n${hunk}`;
    const hash = "9318c2146eb8f0d4e5488f5956fb3f0142b62c01";
    const summary = (text: string): unknown[] =>
        parseUnifiedDiff(text).map((entry) => [
            entry.newPath,
            entry.hunks.length,
            entry.brokenHunkIndex,
        ]);
    const clean = [
        ["x", 1, undefined],
        ["x", 1, undefined],
    ];

    it.each([
        [
            "format-patch without a signature",
            `\nFrom ${hash} Mon Sep 17 00:00:00 2001\nSubject: two\n\n- bullet\n+plus\n---\n x | 2 +-\n\n`,
        ],
        [
            "log --stat -p",
            `\ncommit ${hash}\n\n    - three\n---\n x | 2 +-\n\n`,
        ],
        ["log -p --format=%B", "two\n\n- bullet\n+plus\n\n\n"],
        ["a quoted hunk in a mail", `\nFrom ${hash} x\n@@ -9 +9 @@\n-q\n`],
    ])("keeps message text out of the files: %s", (_name, between) => {
        expect(summary(file + between + file)).toEqual(clean);
    });

    it("keeps message text out after a file with no hunk", () => {
        const rename = "diff --git a/o b/n\nrename from o\nrename to n\n";
        expect(summary(`${rename}two\n\n- bullet\n\n${file}`)).toEqual([
            ["n", 0, undefined],
            ["x", 1, undefined],
        ]);
    });

    it.each([
        ["right after the hunk", `${file}- bullet\n\n${file}`],
        ["after a mangled header", `${file}@ -3 +3 @\n-c\n${file}`],
        ["before a later hunk", `${file}note\n-c\n@@ -5 +5 @@\n-e\n+f\n`],
    ])("marks changed lines %s", (_name, text) => {
        expect(parseUnifiedDiff(text)[0]?.brokenHunkIndex).toBe(0);
    });

    it("skips a combined diff and reads the next file", () => {
        const combined = (path: string): string =>
            `diff --cc ${path}\nindex 1,2..0\n--- a/${path}\n+++ b/${path}\n@@@ -1 -1 +1,3 @@@\n++<<<<<<< HEAD\n --- y\n++>>>>>>> other\n`;
        const text = combined("c") + combined("d") + file;
        expect(summary(text)).toEqual([
            ["c", 0, 0],
            ["d", 0, 0],
            ["x", 1, undefined],
        ]);
    });

    it.each([
        ["old mode 100644\nnew mode 100755\n"],
        ["Binary files a/plan b/i.png and b/plan b/i.png differ\n"],
    ])("reads a folder name that ends in ` b`: %s", (lines) => {
        const [entry] = parseUnifiedDiff(
            `diff --git a/plan b/i.png b/plan b/i.png\n${lines}`,
        );
        expect(entry).toMatchObject({
            oldPath: "plan b/i.png",
            newPath: "plan b/i.png",
        });
    });

    it.each(["rename", "copy"])(
        "takes the paths of a %s from its lines",
        (word) => {
            const [entry] = parseUnifiedDiff(
                `diff --git a/plan b/n b/plan b/m\nsimilarity index 100%\n${word} from plan b/n\n${word} to plan b/m\n`,
            );
            expect(entry).toMatchObject({
                oldPath: "plan b/n",
                newPath: "plan b/m",
            });
        },
    );

    it("stays linear on long text after a git file", () => {
        const started = performance.now();
        expect(parseUnifiedDiff(file + "note\n".repeat(100_000))).toHaveLength(
            1,
        );
        expect(performance.now() - started).toBeLessThan(1000);
    });

    it("reads on while one side of a hunk still needs a line", () => {
        const [file] = parseUnifiedDiff("@@ -1 +1,2 @@\n+x\n+y\n+z\n a\n");

        expect(file?.hunks[0]?.lines.map((line) => line.type)).toEqual([
            "add",
            "add",
            "add",
            "context",
        ]);
        expect(file?.brokenHunkIndex).toBeUndefined();
    });
});
