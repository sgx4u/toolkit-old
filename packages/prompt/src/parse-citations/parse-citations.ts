import type { PromptDocumentType } from "../format-documents/format-documents.type.js";
import type {
    CitationType,
    ParseCitationsArgumentsType,
} from "./parse-citations.type.js";

/** `[2]` or `[1, 3]`. */
const markerPattern = /\[(\d{1,4}(?:[ \t]*,[ \t]*\d{1,4})*)\]/g;

/**
 * Finds the citation markers of a reply, such as `[2]` or `[1, 3]`, and the
 * documents they name.
 *
 * A number is the `index` `formatDocuments` wrote. A marker whose numbers name
 * no document has an empty `documents` list, so an invented source can be
 * removed. Markers inside fenced or inline code, Markdown links such as
 * `[1](url)` and link definitions such as `[1]: https://…` are skipped.
 *
 * @returns One entry for each marker, in order.
 * @example
 * parseCitations({ text: "Hot [1].", documents: [{ content: "…", title: "A" }] })
 * // [{ start: 4, end: 7, numbers: [1], documents: [{ content: "…", title: "A" }] }]
 * @see {@link formatDocuments} Numbers the sources.
 */
export function parseCitations<DocumentType extends PromptDocumentType>({
    text,
    documents,
}: ParseCitationsArgumentsType<DocumentType>): CitationType<DocumentType>[] {
    const citations: CitationType<DocumentType>[] = [];
    for (const match of maskCode(text).matchAll(markerPattern)) {
        const start = match.index;
        const end = start + match[0].length;
        if (isLink(text, start, end)) continue;
        const numbers = match[1]!.split(",").map(Number);
        const named = numbers.flatMap((number) => {
            const document = documents[number - 1];
            return document === undefined ? [] : [document];
        });
        citations.push({ start, end, numbers, documents: named });
    }

    return citations;
}

/** The text with its code written as spaces, so every index stays. */
function maskCode(text: string): string {
    // A code span does not cross a blank line.
    return maskFences(text)
        .split(/(\n[ \t\r]*\n)/)
        .map(maskInlineCode)
        .join("");
}

/** Blanks the fenced code blocks, an unclosed one to the end. */
function maskFences(text: string): string {
    let fence: string | undefined;

    return text
        .split("\n")
        .map((line) => {
            const [, marker, info] =
                /^[ \t]{0,3}(`{3,}|~{3,})(.*)\r?$/.exec(line) ?? [];
            if (fence === undefined) {
                if (marker === undefined) return line;
                if (marker.startsWith("`") && info!.includes("`")) return line;
                fence = marker;
            } else if (marker?.startsWith(fence) && info!.trim() === "") {
                fence = undefined;
            }
            return " ".repeat(line.length);
        })
        .join("\n");
}

/** Blanks each inline code span: a backtick run up to the next of its length. */
function maskInlineCode(text: string): string {
    const runs = [...text.matchAll(/`+/g)];
    const byLength = new Map<number, number[]>();
    runs.forEach((run, position) => {
        const list = byLength.get(run[0].length) ?? [];
        list.push(position);
        byLength.set(run[0].length, list);
    });
    const next = new Map<number, number>();
    let result = "";
    let from = 0;
    for (let position = 0; position < runs.length; position += 1) {
        const length = runs[position]![0].length;
        const list = byLength.get(length)!;
        let at = next.get(length) ?? 0;
        while (at < list.length && list[at]! <= position) at += 1;
        next.set(length, at);
        const close = list[at];
        if (close === undefined) continue;
        const start = runs[position]!.index;
        const end = runs[close]!.index + length;
        result += text.slice(from, start) + " ".repeat(end - start);
        from = end;
        position = close;
    }

    return result + text.slice(from);
}

/** Whether the marker is the text of a link or a link definition. */
function isLink(text: string, start: number, end: number): boolean {
    if (text[end] === "(") return true;

    return (
        (start === 0 || text[start - 1] === "\n") &&
        /^:[ \t]*<?https?:/.test(text.slice(end, end + 20))
    );
}
