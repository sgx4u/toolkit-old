import { describe, expect, it } from "vitest";
import { formatUnifiedDiff } from "../format-unified-diff/format-unified-diff.js";
import { parseUnifiedDiff } from "../parse-unified-diff/parse-unified-diff.js";
import { applyUnifiedDiff } from "./apply-unified-diff.js";

describe("applyUnifiedDiff", () => {
    it("applies a removed line that starts with two dashes", () => {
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
        expect(
            applyUnifiedDiff({ text: "-- old comment\nSELECT 1;\n", patch }),
        ).toEqual({ applied: true, text: "-- new comment\nSELECT 1;\n" });
        const first = "-- a\n-- b\nx\n";
        const second = "-- c\nx\n";
        expect(
            applyUnifiedDiff({
                text: first,
                patch: formatUnifiedDiff({ first, second }),
            }),
        ).toEqual({ applied: true, text: second });
    });

    it("round-trips formatUnifiedDiff for many line arrays", () => {
        for (let seed = 1; seed <= 40; seed += 1) {
            const first = randomLines(seed);
            const second = seed % 5 === 0 ? first : randomLines(seed + 99);
            for (const contextLines of [0, 1, 3]) {
                const patch = formatUnifiedDiff({
                    first,
                    second,
                    contextLines,
                });
                const result = applyUnifiedDiff({ text: first, patch });
                expect(result).toEqual({ applied: true, text: second });
            }
        }
    });

    it("round-trips lines that contain a carriage return", () => {
        const first = "a\rb\rc";
        const second = "a\rX\rc";
        const patch = formatUnifiedDiff({ first, second });
        expect(applyUnifiedDiff({ text: first, patch })).toEqual({
            applied: true,
            text: second,
        });
        expect(
            applyUnifiedDiff({
                text: "a\r",
                patch: formatUnifiedDiff({ first: "a\r", second: "a\r\n" }),
            }),
        ).toEqual({ applied: true, text: "a\r\n" });
    });

    it("keeps each original line ending", () => {
        const text = "a\r\nb\nc\r\n";
        const patch = formatUnifiedDiff({
            first: text,
            second: "a\r\nB\nc\r\n",
        });
        expect(applyUnifiedDiff({ text, patch })).toEqual({
            applied: true,
            text: "a\r\nB\nc\r\n",
        });
    });

    it("finds a hunk whose line number is wrong", () => {
        const text = "keep\na\nb\nc\n";
        const patch = "--- first\n+++ second\n@@ -1,2 +1,2 @@\n a\n-b\n+B\n";
        expect(applyUnifiedDiff({ text, patch })).toEqual({
            applied: true,
            text: "keep\na\nB\nc\n",
        });
    });

    it("treats an empty or whitespace-only patch as a no-op", () => {
        expect(applyUnifiedDiff({ text: "keep\n", patch: "" })).toEqual({
            applied: true,
            text: "keep\n",
        });
        expect(applyUnifiedDiff({ text: "keep\n", patch: "  \n\t" })).toEqual({
            applied: true,
            text: "keep\n",
        });
        expect(
            applyUnifiedDiff({
                text: "same\n",
                patch: formatUnifiedDiff({ first: "same\n", second: "same\n" }),
            }),
        ).toEqual({ applied: true, text: "same\n" });
    });

    it("fails a multi-file patch and a hunk that does not fit", () => {
        expect(
            applyUnifiedDiff({
                text: "a\n",
                patch: "--- a\n+++ b\n@@ -1 +1 @@\n-a\n+b\n--- c\n+++ d\n@@ -1 +1 @@\n-c\n+d\n",
            }),
        ).toEqual({ applied: false, hunkIndex: 0 });
        expect(
            applyUnifiedDiff({
                text: "zzz\n",
                patch: "--- a\n+++ b\n@@ -1 +1 @@\n-a\n+b\n",
            }),
        ).toEqual({ applied: false, hunkIndex: 0 });
    });
});

/** A short deterministic text of lines, with or without a final newline. */
function randomLines(seed: number): string {
    const alphabet = ["a", "b", "c", "keep", "a\rb", "x\ry"];
    const endings = ["\n", "\r\n"];
    let value = seed * 17 + 3;
    const count = (value % 5) + 1;
    let body = "";
    for (let index = 0; index < count; index += 1) {
        value = (value * 33 + 7) % 997;
        body += alphabet[value % alphabet.length] as string;
        if (index < count - 1 || seed % 2 === 0) {
            value = (value * 33 + 7) % 997;
            body += endings[value % endings.length] as string;
        }
    }

    return body;
}

describe("applyUnifiedDiff with a patch that is not clean", () => {
    const text = "a\nb\nc\nd\n";
    const apply = (patch: string): unknown => applyUnifiedDiff({ text, patch });
    const changed = { applied: true, text: "a\nB\nC\nd\n" };
    const body = " a\n-b\n+B\n-c\n+C\n d\n";

    it("reads a hunk with more lines than its header states", () => {
        expect(apply(`@@ -1,2 +1,2 @@\n${body}`)).toEqual(changed);
        expect(
            apply(`--- a/x\n+++ b/x\n@@ -1,2 +1,2 @@\n${body}-- \n2.43.0\n\n`),
        ).toEqual(changed);
        expect(
            applyUnifiedDiff({
                text,
                patch: parseUnifiedDiff(`@@ -1,2 +1,2 @@\n${body}`)[0]!,
            }),
        ).toEqual(changed);
    });

    it("reads a hunk whose two sides miss the same number of lines", () => {
        expect(apply(`@@ -1,9 +1,9 @@\n${body}\n\n`)).toEqual(changed);
        expect(apply("@@ -1,5 +1,5 @@\n-a\n+A\n@@ -4 +4 @@\n-d\n+D\n")).toEqual(
            { applied: true, text: "A\nb\nc\nD\n" },
        );
    });

    it.each([
        ["one short side", "@@ -1,4 +1,4 @@\n a\n-b\n", 0],
        ["no changed line", "@@ -1,4 +1,4 @@\n", 0],
        ["a line without a marker", "@@ -1,3 +1,3 @@\n a\n-b\n+B\nc\n", 0],
        ["changes after a blank line", "@@ -1 +1 @@\n-a\n+A\n\n-c\n+C\n", 0],
        ["changes after prose", "@@ -1 +1 @@\n-a\n+A\nnote\n+C\n", 0],
        ["an unreadable header", "--- a\n+++ b\n@@ @@\n-a\n+A\n", 0],
        ["a mangled header", "--- a\n+++ b\n@ -1 +1 @@\n-a\n+A\n", 0],
        ["a second unreadable header", "@@ -1 +1 @@\n-a\n+A\n@@ .. @@\n", 1],
        ["a binary change", "diff --git a/i b/i\nBinary files differ\n", 0],
    ])("fails on %s", (_name, patch, hunkIndex) => {
        expect(apply(patch)).toEqual({ applied: false, hunkIndex });
    });

    it("fails on a file object with a short hunk", () => {
        const file = parseUnifiedDiff("@@ -1,3 +1,3 @@\n-a\n+A\n")[0]!;
        expect(applyUnifiedDiff({ text, patch: file })).toEqual({
            applied: false,
            hunkIndex: 0,
        });
    });

    it("takes LF and CRLF patches on a CRLF text", () => {
        const crlf = "a\r\nb\r\n";
        const patch = "--- x\n+++ x\n@@ -1,2 +1,3 @@\n a\n-b\n+B\n+c\n";
        for (const form of [patch, patch.replaceAll("\n", "\r\n")]) {
            expect(applyUnifiedDiff({ text: crlf, patch: form })).toEqual({
                applied: true,
                text: "a\r\nB\r\nc\r\n",
            });
        }
        expect(
            applyUnifiedDiff({ text: crlf, patch: "@@ -1 +1 @@\n-z\n+y\n" }),
        ).toEqual({ applied: false, hunkIndex: 0 });
    });
});
