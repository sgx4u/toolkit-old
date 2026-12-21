import { normalizeLabel } from "../strip-markdown/strip-inline-markdown.js";

/** A Markdown thematic break such as `---` or `* * *`. */
export const ruleExpression: RegExp =
    /^\s{0,3}(?:(?:\*\s*){3,}|(?:-\s*){3,}|(?:_\s*){3,})$/;

/** A Markdown link definition, whose first group is the label. */
export const definitionExpression: RegExp = /^\s{0,3}\[([^\]^][^\]]*)\]:\s*\S/;

/** The labels of the link definitions in `lines`. */
export function readReferences(lines: readonly string[]): Set<string> {
    const references = new Set<string>();
    for (const line of lines) {
        const label = definitionExpression.exec(line)?.[1];
        if (label !== undefined) references.add(normalizeLabel(label));
    }

    return references;
}
