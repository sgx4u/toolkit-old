import { describe, expect, it } from "vitest";
import { diffLines, formatUnifiedDiff } from "./diff-lines.js";

function diff(before: string, after: string): string[] {
    return formatUnifiedDiff(diffLines([...before], [...after]), {
        before: "a",
        after: "b",
    });
}

describe("diffLines and formatUnifiedDiff", () => {
    it("gives nothing for equal texts", () => {
        expect(diff("abc", "abc")).toEqual([]);
        expect(diff("", "")).toEqual([]);
    });

    it("shows a changed line as removed, then added, with one line around it", () => {
        expect(diff("abcde", "abxde")).toEqual([
            "--- a",
            "+++ b",
            "@@ -2,3 +2,3 @@",
            " b",
            "-c",
            "+x",
            " d",
        ]);
    });

    it("splits changes that are far apart", () => {
        expect(diff("abcdefg", "xbcdefgh")).toEqual([
            "--- a",
            "+++ b",
            "@@ -1,2 +1,2 @@",
            "-a",
            "+x",
            " b",
            "@@ -7,1 +7,2 @@",
            " g",
            "+h",
        ]);
    });

    it("handles an empty side", () => {
        expect(diff("", "a")).toEqual([
            "--- a",
            "+++ b",
            "@@ -0,0 +1,1 @@",
            "+a",
        ]);
        expect(diff("a", "")).toEqual([
            "--- a",
            "+++ b",
            "@@ -1,1 +0,0 @@",
            "-a",
        ]);
    });

    it("shows a moved line where it was and where it goes", () => {
        expect(
            diffLines(["b", "a", "c"], ["a", "b", "c"]).filter(
                ({ kind }) => kind !== "same",
            ),
        ).toHaveLength(2);
    });
});
