import type { HtmlElementNodeType, HtmlNodeType } from "@sgx4u/html-toolkit";
import type { RenderContextType } from "./render-context.js";

/** Elements that start a block of their own. */
export const blockElements: ReadonlySet<string> = new Set(
    "address article aside blockquote body caption center details dialog div dl dt dd fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 head header hr html li main menu nav ol p pre section summary table tbody td tfoot th thead tr ul".split(
        " ",
    ),
);

/** The Markdown mark of an element. */
const marks: ReadonlyMap<string, string> = new Map([
    ["strong", "**"],
    ["b", "**"],
    ["em", "*"],
    ["i", "*"],
    ["del", "~~"],
    ["s", "~~"],
    ["strike", "~~"],
]);

const codeElements: ReadonlySet<string> = new Set([
    "code",
    "kbd",
    "samp",
    "tt",
]);

/**
 * Writes nodes as the inside of one block. A line break in the result stands
 * for `br`; text holds none.
 */
export function renderInline(
    nodes: HtmlNodeType[],
    context: RenderContextType,
    openMarks: readonly string[] = [],
): string {
    let output = "";
    for (const node of nodes) {
        let part = "";
        if (node.type === "text") {
            part = escapeText(node.text.replaceAll(/[\t\n\f\r ]+/g, " "));
        } else if (node.type === "element") {
            part = renderInlineElement(node, context, openMarks);
        }
        // `!` in front of a link would make it an image.
        if (part.startsWith("[") && output.endsWith("!")) {
            output = `${output.slice(0, -1)}\\!`;
        }
        // Two bold or struck runs side by side are one: `**a****b**` is not.
        const joined = ["**", "~~"].find(
            (mark) => output.endsWith(mark) && part.startsWith(mark),
        );
        output = joined ? output.slice(0, -2) + part.slice(2) : output + part;
    }

    return output;
}

/** Writes one element that sits in a line of text. */
function renderInlineElement(
    element: HtmlElementNodeType,
    context: RenderContextType,
    openMarks: readonly string[],
): string {
    const { name, children } = element;
    if (context.ignoredTags.has(name)) return "";
    if (name === "br") return "\n";
    if (name === "img") return renderImage(element, context);
    if (name === "a") return renderLink(element, context, openMarks);
    if (codeElements.has(name)) return renderCode(readText(children, context));

    const mark = marks.get(name);
    if (mark !== undefined && !openMarks.includes(mark)) {
        const inside = renderInline(children, context, [...openMarks, mark]);
        return wrap(inside, mark);
    }

    const inside = renderInline(children, context, openMarks);

    // A block that ends up in a line, such as in a table cell, is set apart.
    return blockElements.has(name) ? ` ${inside} ` : inside;
}

/** Puts a mark around text, keeping the spaces at its ends outside. */
function wrap(text: string, mark: string): string {
    const inside = text.trim();
    if (inside === "") return text;
    const start = text.slice(0, text.length - text.trimStart().length);
    const end = text.slice(text.trimEnd().length);

    return `${start}${mark}${inside}${mark}${end}`;
}

/** Writes a code span whose fence is not in the code. */
function renderCode(text: string): string {
    const code = text.replaceAll(/[\t\n\f\r ]+/g, " ").trim();
    if (code === "") return text === "" ? "" : " ";
    const runs = new Set(code.match(/`+/g) ?? []);
    let fence = "`";
    while (runs.has(fence)) fence += "`";
    const gap = code.startsWith("`") || code.endsWith("`") ? " " : "";

    return `${fence}${gap}${code}${gap}${fence}`;
}

/** The text of nodes as written, with a line break for `br`. */
export function readText(
    nodes: HtmlNodeType[],
    context: RenderContextType,
): string {
    let text = "";
    for (const node of nodes) {
        if (node.type === "text") text += node.text;
        else if (node.type !== "element") continue;
        else if (node.name === "br") text += "\n";
        else if (!context.ignoredTags.has(node.name)) {
            text += readText(node.children, context);
        }
    }

    return text;
}

/** Writes a link, or only its text when the address cannot be used. */
function renderLink(
    element: HtmlElementNodeType,
    context: RenderContextType,
    openMarks: readonly string[],
): string {
    const label = renderInline(element.children, context, openMarks);
    const url = readUrl(element.attributes.href, context);
    const text = label.replaceAll("\n", " ").trim();
    if (url === undefined || text === "") return label;
    const space = /^\s/.test(label) ? " " : "";
    const endSpace = /\s$/.test(label) ? " " : "";

    return `${space}[${text}](${url}${renderTitle(element)})${endSpace}`;
}

/** Writes an image, or its alternative text. */
function renderImage(
    element: HtmlElementNodeType,
    context: RenderContextType,
): string {
    if (!context.includeImages) return "";
    const alt = escapeText(
        (element.attributes.alt ?? "").replaceAll(/\s+/g, " "),
    );
    const url = readUrl(element.attributes.src, context);

    return url === undefined ? alt : `![${alt}](${url}${renderTitle(element)})`;
}

/**
 * The address ready for a link, resolved against the base, or `undefined`
 * when it is empty or could run script or hold data.
 */
function readUrl(
    value: string | undefined,
    context: RenderContextType,
): string | undefined {
    let url = value?.trim() ?? "";
    if (url === "") return undefined;
    try {
        // `URL` reads the scheme as a browser does.
        const { protocol } = new URL(url, "http://relative.invalid/");
        if (/^(javascript|vbscript|data):$/.test(protocol)) return undefined;
        if (context.baseUrl !== undefined) {
            url = new URL(url, context.baseUrl).href;
        }
    } catch {
        // An address that `URL` rejects stays as written.
    }
    url = url.replaceAll(/[\s<>\\]/g, (character) =>
        encodeURIComponent(character),
    );

    return isBalanced(url)
        ? url
        : url.replaceAll("(", "%28").replaceAll(")", "%29");
}

/** Whether every parenthesis has its partner. */
function isBalanced(text: string): boolean {
    let open = 0;
    for (const character of text) {
        if (character === "(") open += 1;
        if (character === ")") open -= 1;
        if (open < 0) return false;
    }

    return open === 0;
}

/** The title part of a link or an image. */
function renderTitle(element: HtmlElementNodeType): string {
    const title = (element.attributes.title ?? "").replaceAll(/\s+/g, " ");

    return title === "" ? "" : ` "${title.replaceAll(/["\\]/g, "\\$&")}"`;
}

/**
 * Escapes only what could be read as Markdown where it stands, so
 * `snake_case`, `2 * 3` and `(a)` stay. Line starts are escaped later.
 */
function escapeText(text: string): string {
    return text
        .replaceAll(/\\(?=[!-/:-@[-`{-~\s]|$)/g, "\\\\")
        .replaceAll(/[`[\]]|<(?=[a-z/!?]|$)|&(?=#?[a-z0-9]+;)/gi, "\\$&")
        .replaceAll(/~(?=~)|(?<=~)~/g, "\\~")
        .replaceAll(/(?<! )\*|\*(?! )/g, "\\*")
        .replaceAll(/(?<![\p{L}\p{N}])_(?! )|(?<! )_(?![\p{L}\p{N}])/gu, "\\_");
}
