/** A Markdown thematic break such as `---` or `* * *`. */
export const ruleExpression: RegExp =
    /^\s{0,3}(?:(?:\*\s*){3,}|(?:-\s*){3,}|(?:_\s*){3,})$/;

/** A Markdown link definition, whose first group is the label. */
export const definitionExpression: RegExp = /^\s{0,3}\[([^\]^][^\]]*)\]:\s*\S/;

/**
 * Writes each tab before or between the block markers of a line as the spaces
 * up to the next multiple of four. A tab in the text stays.
 */
export function expandMarkdownTabs(line: string): string {
    if (!line.includes("\t")) return line;
    const markers = /^[\s>*+\-\d.)#=]*/.exec(line)![0];
    let result = "";
    for (const part of markers.split(/(\t)/)) {
        result += part === "\t" ? " ".repeat(4 - (result.length % 4)) : part;
    }

    return result + line.slice(markers.length);
}

/**
 * Index of the first line after YAML front matter, or `0` without it. It
 * starts with a `key:`, after blank lines or after comments. Both together are
 * read as a rule and a heading, which is how a slide deck starts.
 */
export function findYamlFrontMatterEnd(lines: readonly string[]): number {
    if (lines[0]?.trimEnd() !== "---") return 0;
    let first = 1;
    const skipped = lines[1]?.trim() === "" ? /^\s*$/ : /^\s*#/;
    while (first < lines.length && skipped.test(lines[first]!)) first += 1;
    if (!/^[^\s#:][^:]*:(?:\s|$)/.test(lines[first] ?? "")) return 0;
    const end = lines.findIndex(
        (line, index) => index > 0 && line.trimEnd() === "---",
    );

    return end + 1;
}

/**
 * Index of the first line after TOML front matter, or `0` without it. A
 * first line of `+++` and a later `+++` line are enough, since Markdown
 * gives `+++` no meaning of its own.
 */
export function findTomlFrontMatterEnd(lines: readonly string[]): number {
    if (lines[0]?.trimEnd() !== "+++") return 0;
    const end = lines.findIndex(
        (line, index) => index > 0 && line.trimEnd() === "+++",
    );

    return end + 1;
}
