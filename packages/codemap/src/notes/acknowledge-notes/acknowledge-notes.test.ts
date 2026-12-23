import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createCliProject } from "../../../test/cli-project.js";
import { loadConfig } from "../../config/load-config/load-config.js";
import { acknowledgeNotes } from "./acknowledge-notes.js";

describe("acknowledgeNotes", () => {
    it("stamps the file hash on a file note, refuses an empty one and rejects an id without a note", async () => {
        const project = await createCliProject({
            "src/a.ts": "export const a = 1;\nexport const b = 2;\n",
            "docs/graph/notes/src/a.ts.yml":
                'schema: 1\nfile:\n    summary: A.\nnodes:\n    "src/a.ts#a":\n        summary:\n',
        });
        const configDirectory = path.join(project, "docs", "graph");
        const config = await loadConfig({
            configPath: path.join(configDirectory, "codemap.config.json"),
        });
        const acknowledge = async (
            ids: readonly string[],
        ): ReturnType<typeof acknowledgeNotes> =>
            await acknowledgeNotes({
                config,
                configDirectory,
                selection: { kind: "ids", ids },
                cwd: configDirectory,
            });

        expect(await acknowledge(["./src\\a.ts"])).toMatchObject({
            unedited: ["src/a.ts"],
        });
        expect(await acknowledge(["src/a.ts", "src/a.ts#b"])).toEqual({
            kind: "unknown",
            ids: ["src/a.ts#b"],
        });
        expect(await acknowledge(["src/a.ts#a", "src/a.ts"])).toEqual({
            kind: "acknowledged",
            edited: [],
            unedited: ["src/a.ts"],
            empty: ["src/a.ts#a"],
            skipped: [],
        });
        expect(
            await readFile(
                path.join(configDirectory, "notes", "src", "a.ts.yml"),
                "utf8",
            ),
        ).toMatch(
            /^schema: 1\nfile:\n {4}summary: A\.\n {4}reviewed:\n {8}file: "?[0-9a-f]{12}"?\n {8}text: "?[0-9a-f]{12}"?\nnodes:\n {4}"src\/a\.ts#a":\n {8}summary:\n$/u,
        );
    });
});
