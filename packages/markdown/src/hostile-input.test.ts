import { describe, expect, it } from "vitest";
import * as markdownPackage from "./index.js";

/**
 * The most one call may take. A call whose time grows with the square of the
 * length takes far longer than this at 100,000 characters, so the limit tells that apart from a
 * linear call on a slow machine that also measures coverage.
 */
const timeLimitMs = 2000;

/** The most the calls of one function may take together, about fifty of them. */
const testTimeLimitMs = 60_000;

const hostileLength = 100_000;

const hostileTexts = [
    "a".repeat(hostileLength),
    `${"a.".repeat(12_500)}${" ".repeat(12_500)}${"<".repeat(12_500)}${"@".repeat(12_500)}${"(".repeat(12_500)}${")".repeat(12_500)}`,
    "[".repeat(hostileLength),
    "{".repeat(hostileLength),
    "![ ".repeat(Math.floor(hostileLength / 3)),
    "[a](".repeat(25_000),
    "[](".repeat(Math.floor(hostileLength / 3)),
    `${"[a](".repeat(25_000)} )`,
    `${"[".repeat(8000)}${'](x "\\"'.repeat(8000)})`,
    "<div>".repeat(hostileLength / 5),
    `${"<ul><li>".repeat(300)}${"<li>a".repeat(15_000)}`,
    `${"<blockquote>".repeat(300)}${"<p>a".repeat(20_000)}`,
    `<table><tr>${"<td>".repeat(10_000)}${"<tr>".repeat(10_000)}`,
    "<table><tr><td colspan=999999>a".repeat(2000),
    `<p>${"<span>".repeat(490)}${"a<br> ".repeat(15_000)}`,
    `<a href=/x>${"a ".repeat(hostileLength / 2)}</a>`,
    "<b> a".repeat(20_000),
    `<pre>${"`".repeat(hostileLength)}`,
    "_*~`\\".repeat(hostileLength / 5),
    "a **".repeat(25_000),
    "**a _b ".repeat(12_500),
    "` `` ".repeat(20_000),
    '[a]("'.repeat(20_000),
    "![[".repeat(30_000),
    "```\n".repeat(25_000),
    "# a\n".repeat(25_000),
    "[a](/b) ".repeat(12_500),
    `${"a|".repeat(10_000)}\n${"-|".repeat(10_000)}\n${"b\n".repeat(30_000)}`,
    "a\n|-|\n".repeat(14_000),
    `[${" ".repeat(hostileLength)}a](x)`,
    `${"[".repeat(50_000)}${"[a](b)".repeat(8000)}`,
    "> ".repeat(50_000),
    `${"- ".repeat(50)}a\n${"\n".repeat(hostileLength)}`,
    "[a]: b\n".repeat(14_000),
    "<td rowspan=999 colspan=999>a".repeat(3000),
    "a<s>x</s>".repeat(11_000),
    `<b><code>${"*".repeat(hostileLength)}x</code></b>y`,
    `<b><a href="${"*".repeat(hostileLength)}">x</a></b>y`,
    `<p>${"-".repeat(hostileLength)}x</p>`,
    `<p>${"<br>-".repeat(20_000)}</p>`,
    `<b>${"~".repeat(hostileLength)}</b>y`,
    `<b>${"\\".repeat(hostileLength)}</b>y`,
    "<b>a</b><i>b</i>".repeat(6000),
    "<b><i>.a</i></b>".repeat(6000),
    `<p>${"<a href=/x>a</a><br>".repeat(5000)}</p>`,
    `<p>${"<code>`</code> ".repeat(7000)}</p>`,
    `<p>${"<@".repeat(50_000)}</p>`,
    `<b>${"<i>a</i> ".repeat(11_000)}</b>`,
    `<b>${"x<a href=/y>y</a>".repeat(6000)}</b>`,
    "<ul></ul><ul><li>a</ul>".repeat(4000),
    `# [z]: /u\n\n[z]: /u\n\n# ${"[a][".repeat(19_998)}${"]".repeat(19_998)}`,
    "src/**/".repeat(14_000),
];

const functionNames = Object.entries(markdownPackage)
    .filter(([, value]) => typeof value === "function")
    .map(([name]) => name)
    .sort();

describe("hostile input", () => {
    it.each(functionNames)(
        "%s finishes a 100,000 character hostile input",
        (name) => {
            const call = (
                markdownPackage as unknown as Record<
                    string,
                    (...arguments_: unknown[]) => unknown
                >
            )[name]!;

            for (const text of hostileTexts) {
                const started = performance.now();
                expect(() => call(argumentFor(name, text))).not.toThrow();
                expect(performance.now() - started).toBeLessThan(timeLimitMs);
            }
        },
        testTimeLimitMs,
    );
});

/** Builds a typed argument that carries `text` for `name`. */
function argumentFor(name: string, text: string): unknown {
    if (name === "formatMarkdownTable") return { rows: [[text]] };
    if (name === "formatCodeBlock") return { code: text };
    if (name === "replaceMarkdownLinks") {
        return { markdown: text, replace: () => "x" };
    }

    return text;
}
