import { splitLinesKeepingBreaks } from "../utils/lines.util.js";
import type {
    CodeBlockType,
    ExtractCodeBlocksArgumentsType,
} from "./extract-code-blocks.type.js";

type FenceType = {
    indent: number;
    marker: string;
    length: number;
    info: string;
};

/**
 * Returns the fenced code blocks of Markdown text or a model reply.
 *
 * A fence is three or more backticks or tildes at the start of a line. It may
 * be indented, as in a list item, and that much indent is removed from each
 * line of the code. A closing fence uses the same character, is at least as
 * long and is indented by at most three characters more, so other fences
 * inside the block are code. The line break before the closing fence is not
 * part of `code`. An unclosed final fence still gives its code, so a cut-off
 * reply is kept. A fence after `>` in a quote is not read. `language` keeps
 * blocks whose tag equals that value, ignoring case. Nothing throws and no
 * input is mutated.
 *
 * The call takes the bare text or one arguments object.
 *
 * @example
 * extractCodeBlocks("```js\nconsole.log(1)\n```")
 * // [{ language: "js", info: "", code: "console.log(1)" }]
 * extractCodeBlocks("no fence") // []
 * @see {@link stripMarkdown} Returns the plain text of a Markdown document.
 * @see {@link escapeMarkdown} Escapes Markdown punctuation.
 * @see {@link extractHeadings} Returns the ATX and setext headings of Markdown.
 * @see {@link splitFrontMatter} Separates Markdown front matter from the body.
 * @see {@link formatCodeBlock} Writes code as a fenced block.
 * @see {@link closePartialMarkdown} Closes what a cut-off reply leaves open.
 */
export function extractCodeBlocks(
    input: string | ExtractCodeBlocksArgumentsType,
): CodeBlockType[] {
    const { text, language }: ExtractCodeBlocksArgumentsType =
        typeof input === "string" ? { text: input } : input;
    const lines = splitLinesKeepingBreaks(text);
    const blocks: CodeBlockType[] = [];
    const filter = language?.toLowerCase() ?? "";

    let index = 0;
    while (index < lines.length) {
        const fence = readOpeningFence(lines[index] as string);
        if (fence === undefined) {
            index += 1;
            continue;
        }

        const collected = readFenceContent(lines, index + 1, fence);
        const parsed = parseInfo(fence.info);
        if (filter.length === 0 || parsed.language.toLowerCase() === filter) {
            blocks.push({
                language: parsed.language,
                info: parsed.info,
                code: collected.code,
            });
        }
        index = collected.next;
    }

    return blocks;
}

/** Reads an opening fence, or `undefined`. */
function readOpeningFence(line: string): FenceType | undefined {
    const indent = countIndent(line);
    const marker = line.charAt(indent);
    if (marker !== "`" && marker !== "~") return undefined;

    const length = countMarkers(line, indent, marker);
    if (length < 3) return undefined;

    const info = line.slice(indent + length).trim();
    if (marker === "`" && info.includes("`")) return undefined;

    return { indent, marker, length, info };
}

/** Content of a fence and the index of the line after it. */
function readFenceContent(
    lines: readonly string[],
    from: number,
    fence: FenceType,
): { code: string; next: number } {
    let code = "";
    for (let index = from; index < lines.length; index += 1) {
        const line = lines[index] as string;
        if (isClosingFence(line, fence)) {
            return {
                code: code.replace(/(?:\r\n|\n|\r)$/u, ""),
                next: index + 1,
            };
        }
        code += line.slice(Math.min(countIndent(line), fence.indent));
    }

    return { code, next: lines.length };
}

/** Language and the rest of an info string. */
function parseInfo(info: string): { language: string; info: string } {
    const end = info.search(/[ \t]/u);
    if (end === -1) return { language: info, info: "" };

    return { language: info.slice(0, end), info: info.slice(end).trim() };
}

/** The number of spaces and tabs at the start of `line`. */
function countIndent(line: string): number {
    let indent = 0;
    while (line.charAt(indent) === " " || line.charAt(indent) === "\t") {
        indent += 1;
    }

    return indent;
}

/** The number of `marker` characters in a row from `start`. */
function countMarkers(line: string, start: number, marker: string): number {
    let end = start;
    while (line.charAt(end) === marker) end += 1;

    return end - start;
}

/** Whether `line` closes `fence`. */
function isClosingFence(line: string, fence: FenceType): boolean {
    const indent = countIndent(line);
    if (indent > fence.indent + 3) return false;
    const length = countMarkers(line, indent, fence.marker);

    return length >= fence.length && line.slice(indent + length).trim() === "";
}
