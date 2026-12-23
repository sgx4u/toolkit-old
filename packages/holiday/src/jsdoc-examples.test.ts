// eslint-disable-next-line no-restricted-imports -- the test reads the sources
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getHolidaysInYear } from "@sgx4u/date-time-toolkit";
import * as holidayPackage from "./index.js";

const names = { ...holidayPackage, getHolidaysInYear };

const examples = readdirSync(new URL(".", import.meta.url), {
    withFileTypes: true,
})
    .filter((entry) => entry.isDirectory())
    .flatMap(({ name }) =>
        readExamples(new URL(`./${name}/`, import.meta.url)),
    );

describe("JSDoc examples", () => {
    it("finds an example of every export", () => {
        expect(examples.length).toBeGreaterThanOrEqual(
            Object.keys(holidayPackage).length,
        );
    });

    it.each(examples)("%s // %s", (call, shown) => {
        expect(evaluate(call)).toEqual(evaluate(shown));
    });
});

/** The `call; // value` lines that follow `@example` in the sources of a folder. */
function readExamples(folder: URL): [string, string][] {
    return readdirSync(folder)
        .filter((file) => file.endsWith(".ts") && !file.endsWith(".test.ts"))
        .flatMap((file) => [
            ...readFileSync(new URL(file, folder), "utf8").matchAll(
                /@example\s+\*\s+(.+?); \/\/ (.+?)\r?$/gmu,
            ),
        ])
        .map(([, call, shown]) => [call!, shown!]);
}

/** The value of an expression that uses the exports of the package. */
function evaluate(expression: string): unknown {
    const run = new Function(...Object.keys(names), `return (${expression});`);
    return run(...Object.values(names));
}
