import path from "node:path";
import { expect, it } from "vitest";
import { loadConfig } from "../../config/load-config/load-config.js";
import { extractProjectFacts } from "./extract-project-facts.js";

it("lists each source file of the fixture project once", async () => {
    const config = await loadConfig({
        configPath: path.resolve(
            import.meta.dirname,
            "../../../test/fixtures/shelf/docs/graph/codemap.config.json",
        ),
    });
    const files = extractProjectFacts(config).map((facts) => facts.file);

    expect(files).toContain("src/bookmarks/bookmarks.service.ts");
    expect(new Set(files).size).toBe(files.length);
}, 20_000);
