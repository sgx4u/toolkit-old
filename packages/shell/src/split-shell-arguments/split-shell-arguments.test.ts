import { describe, expect, it } from "vitest";
import { splitShellArguments } from "./split-shell-arguments.js";

describe("splitShellArguments", () => {
    it("splits on whitespace and joins adjacent parts", () => {
        expect(splitShellArguments("echo hello")).toEqual(["echo", "hello"]);
        expect(splitShellArguments(`a"b"'c'`)).toEqual(["abc"]);
        expect(splitShellArguments("one   two")).toEqual(["one", "two"]);
    });

    it("keeps quotes and escapes as POSIX does", () => {
        expect(splitShellArguments(`'a b'`)).toEqual(["a b"]);
        expect(splitShellArguments(`"a b"`)).toEqual(["a b"]);
        expect(splitShellArguments(`"a\\$b"`)).toEqual(["a$b"]);
        expect(splitShellArguments("a\\ b")).toEqual(["a b"]);
        expect(splitShellArguments(`"a\\nb"`)).toEqual(["a\\nb"]);
        expect(splitShellArguments("| ; & $x")).toEqual(["|", ";", "&", "$x"]);
    });

    it("returns undefined for an unclosed quote or a trailing backslash", () => {
        expect(splitShellArguments("'unclosed")).toBeUndefined();
        expect(splitShellArguments('"unclosed')).toBeUndefined();
        expect(splitShellArguments("trail\\")).toBeUndefined();
        expect(splitShellArguments('"trail\\')).toBeUndefined();
    });

    it("returns [] for empty or blank text", () => {
        expect(splitShellArguments("")).toEqual([]);
        expect(splitShellArguments("   \t")).toEqual([]);
    });
    it("follows POSIX on carriage returns, comments and continued lines", () => {
        expect(splitShellArguments("echo\rhello")).toEqual(["echo\rhello"]);
        expect(splitShellArguments("echo hello # comment")).toEqual([
            "echo",
            "hello",
        ]);
        expect(splitShellArguments("# comment")).toEqual([]);
        expect(splitShellArguments("a # one\nb")).toEqual(["a", "b"]);
        expect(splitShellArguments("a#b '#c' \\#d")).toEqual([
            "a#b",
            "#c",
            "#d",
        ]);
        expect(splitShellArguments("foo\\\nbar")).toEqual(["foobar"]);
        expect(splitShellArguments('"foo\\\nbar"')).toEqual(["foobar"]);
        expect(splitShellArguments("'foo\\\nbar'")).toEqual(["foo\\\nbar"]);
        expect(splitShellArguments("foo \\\nbar")).toEqual(["foo", "bar"]);
        expect(splitShellArguments("\\\n")).toEqual([]);
        expect(splitShellArguments("''")).toEqual([""]);
    });
});
