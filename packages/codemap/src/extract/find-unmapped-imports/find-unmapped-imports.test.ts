import { describe, expect, it } from "vitest";
import { createInMemorySourceFiles } from "../../../test/in-memory-source-files.js";
import { findUnmappedImports } from "./find-unmapped-imports.js";

describe("findUnmappedImports", () => {
    it("names each unreached import of a configured package once, with its importers", () => {
        const [first, second] = createInMemorySourceFiles({
            "/repo/src/a.ts": [
                'import "@x/a/gone";',
                'export * from "@x/a/gone";',
                'export const load = () => import("@x/a");',
                'import "@x/a/theme.css";',
                'import "@x/ab";',
                'import "react";',
                'import "@x/a/user.service";',
            ].join("\n"),
            "/repo/src/b.ts": 'import "@x/a/gone";',
        });

        expect(
            findUnmappedImports({
                root: "/repo",
                entries: [
                    { path: "src/a.ts", sourceFile: first! },
                    { path: "src/b.ts", sourceFile: second! },
                ],
                sourcePaths: new Set(["src/a.ts", "src/b.ts"]),
                packageNames: ["@x/a"],
            }),
        ).toEqual([
            'the import "@x/a" does not reach a mapped file, so no use through it is listed (imported by src/a.ts)',
            'the import "@x/a/gone" does not reach a mapped file, so no use through it is listed (imported by src/a.ts and 1 more)',
            'the import "@x/a/user.service" does not reach a mapped file, so no use through it is listed (imported by src/a.ts)',
        ]);
    });
});
