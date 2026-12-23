import { normalizeLinkLabel } from "./link-label.util.js";
import { unescapeHtmlEntities } from "@sgx4u/html-toolkit";
import { stripInlineMarkdown } from "../strip-markdown/strip-inline-markdown.js";
import type { MarkdownHeadingType } from "../extract-headings/extract-headings.type.js";
import { uniqueGithubAnchor } from "./github-slug.util.js";
import { readMarkdownBlocks } from "./markdown-blocks.util.js";

/**
 * The headings of a document, each with the line it starts on.
 *
 * @example
 * readHeadings("text\n\n## A")
 * // [{ level: 2, text: "A", anchor: "a", line: 2 }]
 */
export function readHeadings(
    markdown: string,
): (MarkdownHeadingType & { line: number })[] {
    const { blocks, definitions } = readMarkdownBlocks(markdown);
    const references = new Set(
        definitions.map(({ label }) => normalizeLinkLabel(label)),
    );
    const occurrences = new Map<string, number>();

    return blocks.flatMap((block) => {
        if (block.kind !== "heading") return [];
        const { level, segments } = block;
        const source = segments.map(({ text }) => text.trim()).join("\n");
        const text = stripInlineMarkdown(source, references, {
            decodeReference: unescapeHtmlEntities,
        });
        // GitHub reads no text from an image and keeps every space.
        const anchorText = stripInlineMarkdown(source, references, {
            decodeReference: unescapeHtmlEntities,
            dropImages: true,
        });

        return {
            level,
            text: text.replace(/\s+/g, " ").trim(),
            anchor: uniqueGithubAnchor(anchorText, occurrences),
            line: segments[0]!.row,
        };
    });
}
