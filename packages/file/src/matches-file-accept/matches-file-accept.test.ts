import { describe, expect, it } from "vitest";
import { matchesFileAccept } from "./matches-file-accept.js";

describe("matchesFileAccept", () => {
    it.each([
        ["photo.PNG", "image/png", "image/*", true],
        ["photo.png", "image/png", "IMAGE/PNG", true],
        ["scan.pdf", "application/pdf", "image/*,.pdf", true],
        ["scan.pdf", "application/pdf", " image/* , application/pdf ", true],
        ["site.tar.gz", "application/gzip", ".tar.gz", true],
        ["site.gz", "application/gzip", ".tar.gz", false],
        ["a.csv", "text/csv; charset=utf-8", "text/csv", true],
        ["a.exe", "application/x-msdownload", "image/*,.pdf", false],
        ["notes.md", "", "text/markdown", true],
        ["IMG.HEIC", "", "image/*", true],
        ["notes.md", "application/octet-stream", ".md", true],
        ["a.png", "application/octet-stream", "image/*", true],
        ["a.bin", "application/octet-stream", "application/octet-stream", true],
        ["a.png", "text/plain", "image/*", false],
        ["pdf", "", "application/pdf", false],
        ["a.unknown", "", "image/*", false],
        ["a.png", "image/png", "pdf", false],
        ["anything", "", "", true],
        ["anything", "", " , ", true],
        ["anything", "", "*/*", true],
        ["anything", "", "*", true],
    ])("judges %s of %o by %o", (name, mimeType, accept, expected) => {
        expect(matchesFileAccept({ name, mimeType, accept })).toBe(expected);
    });

    it("takes a missing type as unknown", () => {
        expect(matchesFileAccept({ name: "a.jpg", accept: "image/*" })).toBe(
            true,
        );
    });
});
