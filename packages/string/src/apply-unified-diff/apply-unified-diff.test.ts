import { describe, expect, it } from "vitest";
import { formatUnifiedDiff } from "../format-unified-diff/format-unified-diff.js";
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
