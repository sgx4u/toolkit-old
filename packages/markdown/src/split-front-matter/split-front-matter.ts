import { splitLines } from "@sgx4u/string-toolkit";
import { splitLinesKeepingBreaks } from "../utils/lines.util.js";
import {
    expandMarkdownTabs,
    findTomlFrontMatterEnd,
    findYamlFrontMatterEnd,
} from "../utils/markdown-block.util.js";
import type {
    FrontMatterFormatType,
    SplitFrontMatterResultType,
} from "./split-front-matter.type.js";

/**
 * Separates the front matter at the top of a Markdown file from the rest.
 *
 * YAML uses `---` and TOML uses `+++`. The YAML rule is the one
 * {@link extractHeadings} applies, so the two agree on that form: the
 * block must start with a `key:` line, after blank lines or after comment
 * lines but not both, which read as a rule and a heading instead. A
 * TOML block only needs its closing `+++` line. The
 * inner text is returned unparsed. When there is no front matter,
 * `frontMatter` and `format` are `undefined` and `body` is the whole
 * text. Nothing throws and no input is mutated.
 *
 * @returns `{ frontMatter, body, format }`.
 * @example
 * splitFrontMatter("---\ntitle: x\n---\n# A")
 * // { frontMatter: "title: x\n", body: "# A", format: "yaml" }
 * splitFrontMatter("# A")
 * // { frontMatter: undefined, body: "# A", format: undefined }
 * @see {@link extractHeadings} Skips the same YAML front matter.
 */
export function splitFrontMatter(text: string): SplitFrontMatterResultType {
    const hasBom = text.startsWith("\uFEFF");
    const source = hasBom ? text.slice(1) : text;
    const keptLines = splitLinesKeepingBreaks(source);
    const expanded = splitLines(source).map(expandMarkdownTabs);
    const yamlEnd = findYamlFrontMatterEnd(expanded);
    const tomlEnd = yamlEnd === 0 ? findTomlFrontMatterEnd(expanded) : 0;
    const end = yamlEnd === 0 ? tomlEnd : yamlEnd;
    if (end === 0) {
        return { frontMatter: undefined, body: text, format: undefined };
    }

    const format: FrontMatterFormatType = yamlEnd === 0 ? "toml" : "yaml";
    const inner = keptLines.slice(1, end - 1).join("");
    const body = keptLines.slice(end).join("");

    return { frontMatter: inner, body, format };
}
