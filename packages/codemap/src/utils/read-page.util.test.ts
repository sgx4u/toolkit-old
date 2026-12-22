import { writeFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createTemporaryDirectory } from "../../test/temporary-directory.js";
import { normalizePage, readPage } from "./read-page.util.js";

describe("normalizePage", () => {
    it("drops a leading byte order mark and turns CRLF into LF", () => {
        expect(normalizePage("\uFEFF# A\r\n\r\nb\r\n")).toBe("# A\n\nb\n");
        expect(normalizePage("a\uFEFFb")).toBe("a\uFEFFb");
    });
});

describe("readPage", () => {
    it("reads a file normalised", async () => {
        const directory = await createTemporaryDirectory();
        const file = path.join(directory, "a.md");
        await writeFile(file, "\uFEFF# A\r\n");
        expect(await readPage(file)).toBe("# A\n");
    });
});
