import { describe, expect, it } from "vitest";
import { createInMemorySourceFiles } from "../../../test/in-memory-source-files.js";
import type { EdgeFactType } from "../extract-file-facts/extract-file-facts.type.js";
import { extractImportEdges } from "./extract-import-edges.js";

const library = {
    "/repo/src/lib.ts":
        "export const value = 1;\nexport type Shape = { id: string };\nexport default function run() {}\n",
    "/repo/src/other.ts": "export const other = 2;\n",
    "/repo/src/globals.d.ts": "export type Global = string;\n",
    "/repo/src/generated/client.ts": "export const client = 3;\n",
    "/repo/node_modules/dep/index.ts": "export const dep = 4;\n",
};

function importEdges(
    text: string,
    sourcePaths?: ReadonlySet<string>,
    isVerbatim = false,
): EdgeFactType[] {
    const files = createInMemorySourceFiles({
        ...library,
        "/repo/src/subject.ts": text,
    });
    const sourceFile = files.at(-1);
    if (sourceFile === undefined) {
        throw new Error("The subject was created.");
    }
    sourceFile
        .getProject()
        .compilerOptions.set({ verbatimModuleSyntax: isVerbatim });
    return extractImportEdges({
        root: "/repo",
        sourceFile,
        filePath: "src/subject.ts",
        sourcePaths,
    });
}

describe("extractImportEdges", () => {
    it("gives an imports edge per import, typeOnly only when it imports types only", () => {
        expect(
            importEdges(
                [
                    'import { value } from "./lib";',
                    'import type { Shape } from "./lib";',
                    'import { type Shape as Inline } from "./lib";',
                    'import run, { type Shape as Mixed } from "./lib";',
                    'import * as everything from "./lib";',
                    'import "./other";',
                ].join("\n"),
            ),
        ).toEqual([
            { from: "src/subject.ts", to: "src/lib.ts", rel: "imports" },
            {
                from: "src/subject.ts",
                to: "src/lib.ts",
                rel: "imports",
                typeOnly: true,
            },
            {
                from: "src/subject.ts",
                to: "src/lib.ts",
                rel: "imports",
                typeOnly: true,
            },
            { from: "src/subject.ts", to: "src/lib.ts", rel: "imports" },
            { from: "src/subject.ts", to: "src/lib.ts", rel: "imports" },
            { from: "src/subject.ts", to: "src/other.ts", rel: "imports" },
        ]);
    });

    it("gives a reexports edge per export from, typeOnly for types only", () => {
        expect(
            importEdges(
                [
                    'export { value } from "./lib";',
                    'export type { Shape } from "./lib";',
                    'export { type Shape as Inline } from "./lib";',
                    'export * from "./other";',
                    'export * as lib from "./lib";',
                    "const local = 1;",
                    "export { local };",
                ].join("\n"),
            ),
        ).toEqual([
            { from: "src/subject.ts", to: "src/lib.ts", rel: "reexports" },
            {
                from: "src/subject.ts",
                to: "src/lib.ts",
                rel: "reexports",
                typeOnly: true,
            },
            {
                from: "src/subject.ts",
                to: "src/lib.ts",
                rel: "reexports",
                typeOnly: true,
            },
            { from: "src/subject.ts", to: "src/other.ts", rel: "reexports" },
            { from: "src/subject.ts", to: "src/lib.ts", rel: "reexports" },
        ]);
    });

    it("gives no edge to a package, a .d.ts file, a missing module or the file itself", () => {
        expect(
            importEdges(
                [
                    'import { dep } from "../node_modules/dep/index";',
                    'import type { Global } from "./globals";',
                    'import { missing } from "not-installed";',
                    'import { value } from "./subject";',
                    'export { dep } from "../node_modules/dep/index";',
                ].join("\n"),
            ),
        ).toEqual([]);
    });

    it("gives no edge to a file the listed source paths leave out", () => {
        const sourcePaths = new Set(["src/subject.ts", "src/lib.ts"]);
        expect(
            importEdges(
                'import { client } from "./generated/client";\nimport { value } from "./lib";',
                sourcePaths,
            ),
        ).toEqual([
            { from: "src/subject.ts", to: "src/lib.ts", rel: "imports" },
        ]);
    });
});

describe("dynamic imports", () => {
    it("gives an imports edge marked dynamic, also inside lazy()", () => {
        expect(
            importEdges(
                [
                    "declare function lazy(load: () => unknown): unknown;",
                    'export const Panel = lazy(() => import("./lib"));',
                    'export const load = async () => await import("./other.js");',
                ].join("\n"),
            ),
        ).toEqual(
            ["src/lib.ts", "src/other.ts"].map((to) => ({
                from: "src/subject.ts",
                to,
                rel: "imports",
                dynamic: true,
            })),
        );
    });

    it("leaves out a path built at run time and a package", () => {
        expect(
            importEdges(
                [
                    "export const load = (name: string) => import(`./${name}`);",
                    'export const dep = () => import("missing-package");',
                ].join("\n"),
            ),
        ).toEqual([]);
    });

    it.each([
        'import { Shape } from "./lib";',
        'import { Shape as Other } from "./lib";',
        'export { Shape } from "./lib";',
    ])("takes %s as type-only unless verbatimModuleSyntax is on", (text) => {
        expect(importEdges(text)[0]?.typeOnly).toBe(true);
        expect(importEdges(text, undefined, true)[0]?.typeOnly).toBeUndefined();
    });

    it.each([
        'import { Shape, value } from "./lib";',
        'import run, { Shape } from "./lib";',
        'export { Shape, value } from "./lib";',
        'import { gone } from "./lib";',
    ])("takes %s as an import of values", (text) => {
        expect(importEdges(text)[0]?.typeOnly).toBeUndefined();
    });

    it("gives a type written as import() a type-only edge", () => {
        expect(
            importEdges(
                [
                    'let shape: import("./lib").Shape | undefined;',
                    'export type Lib = typeof import("./lib");',
                ].join("\n"),
            ),
        ).toEqual(
            Array.from({ length: 2 }, () => ({
                from: "src/subject.ts",
                to: "src/lib.ts",
                rel: "imports",
                typeOnly: true,
            })),
        );
    });
});
