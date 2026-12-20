import { describe, expect, it } from "vitest";
import { extractEmails } from "./extract-emails.js";

describe("extractEmails", () => {
    it("returns addresses in order", () => {
        expect(extractEmails("a@b.co and c@d.co")).toEqual([
            "a@b.co",
            "c@d.co",
        ]);
        expect(extractEmails("mail a@b.com.")).toEqual(["a@b.com"]);
        expect(extractEmails("none")).toEqual([]);
        expect(extractEmails("")).toEqual([]);
    });

    it("leaves surrounding punctuation out", () => {
        expect(extractEmails("a@b.com.. ok")).toEqual(["a@b.com"]);
        expect(extractEmails("<a@b.com> (c@d.org)")).toEqual([
            "a@b.com",
            "c@d.org",
        ]);
        expect(extractEmails("a@b.co,c@d.org;e@f.net")).toEqual([
            "a@b.co",
            "c@d.org",
            "e@f.net",
        ]);
        expect(extractEmails("[a@b.co] {c@d.org}")).toEqual([
            "a@b.co",
            "{c@d.org",
        ]);
        expect(extractEmails("joe\u0301x@b.co")).toEqual([]);
        expect(extractEmails("@a.com")).toEqual([]);
        expect(extractEmails(".a@b.co")).toEqual(["a@b.co"]);
        expect(extractEmails("'a@b.co")).toEqual(["a@b.co"]);
        expect(extractEmails("a@b!.co")).toEqual([]);
        expect(extractEmails("👨‍👩‍👧")).toEqual([]);
        expect(extractEmails("\uD800@b.co")).toEqual([]);
        expect(extractEmails("ada@example.com")).toEqual(["ada@example.com"]);
        expect(extractEmails("a@b")).toEqual([]);
        expect(extractEmails("a@b.xn--p1ai")).toEqual(["a@b.xn--p1ai"]);
    });

    it("finishes a long hostile input quickly", () => {
        const started = Date.now();
        expect(extractEmails(`${"a@".repeat(50_000)}`)).toEqual([]);
        expect(Date.now() - started).toBeLessThan(1000);
    });
});
