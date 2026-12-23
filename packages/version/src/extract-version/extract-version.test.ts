import { describe, expect, it } from "vitest";
import { extractVersion } from "./extract-version.js";

describe("extractVersion", () => {
    it.each([
        { text: "git version 2.45.1.windows.1", expected: "2.45.1" },
        { text: "app@2.1", expected: "2.1.0" },
        { text: "release-2.1", expected: "2.1.0" },
        { text: "v8", expected: "8.0.0" },
        { text: "Python 3.12.1", expected: "3.12.1" },
        { text: "v3.0.0-rc.2", expected: "3.0.0" },
        { text: "no digits here", expected: undefined },
        { text: "Ubuntu 24.04", expected: undefined },
        { text: "9007199254740992", expected: undefined },
        { text: "", expected: undefined },
    ])("reads $text as $expected", ({ text, expected }) => {
        expect(extractVersion(text)).toBe(expected);
    });

    it.each([
        { text: "v3.0.0-rc.2", expected: "3.0.0-rc.2" },
        { text: "2.1-beta.", expected: "2.1.0-beta" },
        { text: "1.0.0-linux.tar.gz", expected: "1.0.0-linux.tar.gz" },
        { text: "1.0.0-rc.01", expected: "1.0.0-rc" },
        { text: "1.0.0-01", expected: "1.0.0" },
        { text: "1.0.0-", expected: "1.0.0" },
        { text: "1.0.0.4-rc", expected: "1.0.0" },
        { text: "1.0.0+build", expected: "1.0.0" },
    ])("keeps the pre-release of $text", ({ text, expected }) => {
        expect(extractVersion({ text, includePrerelease: true })).toBe(
            expected,
        );
    });
});
