import { describe, expect, it } from "vitest";
import * as htmlPackage from "./index.js";

/**
 * The most one call may take. A call whose time grows with the square of the
 * length takes far longer than this at 100,000 characters, so the limit tells that apart from a
 * linear call on a slow machine that also measures coverage.
 */
const timeLimitMs = 2000;
const hostileLength = 100_000;
/** For a whole test, which makes many calls and each has `timeLimitMs`. */
const testTimeoutMs = 60_000;

const hostileTexts = [
    "a".repeat(hostileLength),
    `${"a.".repeat(12_500)}${" ".repeat(12_500)}${"<".repeat(12_500)}${"@".repeat(12_500)}${"(".repeat(12_500)}${")".repeat(12_500)}`,
    "[".repeat(hostileLength),
    "{".repeat(hostileLength),
    "![ ".repeat(Math.floor(hostileLength / 3)),
    "[a](".repeat(25_000),
    "[](".repeat(Math.floor(hostileLength / 3)),
    "<".repeat(hostileLength),
    "<div>".repeat(hostileLength / 5),
    "<b></i>".repeat(Math.floor(hostileLength / 7)),
    "<a ".repeat(Math.floor(hostileLength / 3)),
    `<a ${"x ".repeat(hostileLength / 2)}>`,
    `<a x="${"<".repeat(hostileLength)}`,
    "<!--".repeat(hostileLength / 4),
    "<!-->".repeat(hostileLength / 5),
    "</".repeat(hostileLength / 2),
    "<textarea></textarea>".repeat(5000),
    "&a".repeat(hostileLength / 2),
    `${"<ul><li>".repeat(300)}${"<li>a".repeat(15_000)}`,
    `${"<p> <br> ".repeat(10_000)}`,
    "a@".repeat(hostileLength / 2),
    `${"a".repeat(hostileLength)}@a.co`,
    `http://a.com/${")".repeat(hostileLength)}`,
    "http://,".repeat(hostileLength / 8),
    "a@a.co,".repeat(hostileLength / 7),
    "<pre><div>".repeat(hostileLength / 10),
    `<pre>${" \n".repeat(hostileLength / 2)}x`,
    "<svg>" + "<a/>".repeat(hostileLength / 4),
    "<meta property=og:image content=x>".repeat(3000),
    `<!${"-".repeat(hostileLength)}`,
    `http://a.com/${"）".repeat(hostileLength)}`,
    "</br>".repeat(hostileLength / 5),
];

/** The argument for the exports that do not take a text. */
const toArgument: Record<string, (text: string) => unknown> = {
    findHtmlElements: (text) => ({
        nodes: htmlPackage.parseHtml(text),
        selector: "div div > a[href], .b p",
    }),
    stringifyHtml: (text) => htmlPackage.parseHtml(text),
    truncateHtml: (text) => ({ html: text, maximumLength: hostileLength }),
};

const functionNames = Object.entries(htmlPackage)
    .filter(([, value]) => typeof value === "function")
    .map(([name]) => name)
    .sort();

describe("hostile input", () => {
    it("reads a long selector in time", { timeout: testTimeoutMs }, () => {
        for (const selector of [
            "a ".repeat(hostileLength / 2),
            `[a="${"x".repeat(hostileLength)}`,
            `a${" ".repeat(hostileLength)}!`,
            "[".repeat(hostileLength),
        ]) {
            const started = performance.now();
            htmlPackage.findHtmlElements({ nodes: [], selector });
            expect(performance.now() - started).toBeLessThan(timeLimitMs);
        }
    });

    it.each(functionNames)(
        "%s finishes a 100,000 character hostile input",
        { timeout: testTimeoutMs },
        (name) => {
            const call = (
                htmlPackage as unknown as Record<
                    string,
                    (...arguments_: unknown[]) => unknown
                >
            )[name]!;

            for (const text of hostileTexts) {
                const argument = toArgument[name]?.(text) ?? text;
                const started = performance.now();
                expect(() => call(argument)).not.toThrow();
                expect(performance.now() - started).toBeLessThan(timeLimitMs);
            }
        },
    );
});
