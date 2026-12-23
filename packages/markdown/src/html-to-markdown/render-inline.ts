import type { HtmlElementNodeType, HtmlNodeType } from "@sgx4u/html-toolkit";
import { encodeUnpairedParentheses } from "../utils/address.util.js";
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

const wordStartExpression = /^[^\s\p{P}\p{S}]/u;
const wordEndExpression = /[^\s\p{P}\p{S}]$/u;
const punctuationStartExpression = /^[\p{P}\p{S}]/u;
const punctuationEndExpression = /[\p{P}\p{S}]$/u;

/** A run of elements with one mark, or a single node without a mark. */
type InlinePartType = { mark: string | undefined; nodes: HtmlNodeType[] };

/**
 * Writes nodes as the inside of one block. A line break in the result stands
 * for `br`; text holds none. `before` and `after` are what stands around the
 * nodes, when they are inside a mark.
 */
export function renderInline(
    nodes: HtmlNodeType[],
    context: RenderContextType,
    openMarks: readonly string[] = [],
    before = "",
    after = "",
): string {
    const parts = groupByMark(nodes, context, openMarks);
    let output = "";
    for (const [index, { mark, nodes: group }] of parts.entries()) {
        let part: string;
        if (mark === undefined) {
            part = renderNode(group[0]!, context, openMarks);
        } else {
            const left = output === "" ? before : output.slice(-8);
            const next = parts[index + 1];
            const right = next === undefined ? after : peek(next);
            const inner = [...openMarks, mark];
            const text = renderInline(group, context, inner, left, right);
            part = wrap(text, mark, left, right);
        }
        // `!` in front of a link would make it an image.
        if (part.startsWith("[") && output.endsWith("!")) {
            output = `${output.slice(0, -1)}\\!`;
        }
        // A literal `~` would join the marks of the struck text after it.
        if (part.startsWith("~~") && /(?<!\\)~$/.test(output.slice(-2))) {
            output = `${output.slice(0, -1)}\\~`;
        } else if (
            part.startsWith("~") &&
            /(?<!\\)~~$/.test(output.slice(-3))
        ) {
            if (!part.startsWith("~~")) part = `\\${part}`;
        }
        output += part;
    }

    return output;
}

/**
 * The nodes of one line: elements without a form of their own give their
 * children, and neighbours with the same mark are one run, since
 * `**a****b**` is not two bold words.
 */
function groupByMark(
    nodes: HtmlNodeType[],
    context: RenderContextType,
    openMarks: readonly string[],
    parts: InlinePartType[] = [],
): InlinePartType[] {
    for (const node of nodes) {
        if (node.type === "comment") continue;
        if (node.type !== "element") {
            parts.push({ mark: undefined, nodes: [node] });
            continue;
        }
        const { name, children } = node;
        if (context.ignoredTags.has(name)) continue;
        const mark = marks.get(name);
        const isOwnForm =
            name === "br" ||
            name === "img" ||
            name === "a" ||
            codeElements.has(name) ||
            blockElements.has(name);
        if (mark !== undefined && !openMarks.includes(mark)) {
            const last = parts.at(-1);
            if (last?.mark === mark) {
                for (const child of children) last.nodes.push(child);
            } else parts.push({ mark, nodes: [...children] });
        } else if (isOwnForm) {
            parts.push({ mark: undefined, nodes: [node] });
        } else groupByMark(children, context, openMarks, parts);
    }

    return parts;
}

/** How the Markdown of a part starts, as far as a mark before it cares. */
function peek({ mark, nodes }: InlinePartType): string {
    // An element with a mark may hold nothing.
    const node = nodes[0];
    if (mark !== undefined) {
        return node?.type === "text" ? mark + node.text.slice(0, 2) : mark;
    }
    if (node === undefined) return "";
    if (node.type === "text") return node.text.slice(0, 2);
    if (node.type === "element" && node.name === "br") return "\n";

    // A link, an image and code start with punctuation.
    return "[";
}

/** Writes one node that has no mark. */
function renderNode(
    node: HtmlNodeType,
    context: RenderContextType,
    openMarks: readonly string[],
): string {
    if (node.type === "text") {
        return escapeText(node.text.replaceAll(/[\t\n\f\r ]+/g, " "));
    }
    if (node.type !== "element") return "";
    const { name, children } = node;
    if (name === "br") return "\n";
    if (name === "img") return renderImage(node, context);
    if (name === "a") return renderLink(node, context, openMarks);
    if (codeElements.has(name)) return renderCode(readText(children, context));

    // A block that ends up in a line, such as in a table cell, is set apart.
    return ` ${renderInline(children, context, openMarks)} `;
}

/**
 * Puts a mark around text, between what comes before and after it. Spaces at
 * the ends stay outside. So does punctuation that would stop the mark from
 * opening or closing next to a letter, as in `**Note:**text`; where Markdown
 * syntax stands there, the mark is left out.
 */
function wrap(
    text: string,
    mark: string,
    before: string,
    after: string,
): string {
    let inside = text.trim();
    if (inside === "") return text;
    let start = text.slice(0, text.length - text.trimStart().length);
    let end = text.slice(text.trimEnd().length);
    // `~~~` would not strike anything through.
    if (mark === "~~") {
        inside = inside.replace(/^~/, "\\~").replace(/(?<!\\)~$/, "\\~");
    }

    // Marks of the same character beside these make one run with them, so
    // what matters is the character on the far side of the run.
    const run = mark.startsWith("*") ? /(?<!\\)\*+$/ : /(?<!\\)~+$/;
    const previous = before.replace(run, "");
    const following = after.replace(mark.startsWith("*") ? /^\*+/ : /^~+/, "");
    if (start === "" && wordEndExpression.test(previous)) {
        const marked = /^(?:\*|~~)*/.exec(inside)![0];
        const rest = inside.slice(marked.length);
        // Another mark between the letter and the text is punctuation too.
        if (marked !== "" && marked[0] !== mark[0]) return text;
        if (punctuationStartExpression.test(rest)) {
            const moved = /^(?:\\.|!(?!\[)|[^\\`![<])/u.exec(rest)?.[0];
            if (marked !== "" || moved === undefined) return text;
            start = moved;
            inside = inside.slice(moved.length);
        }
    }
    if (end === "" && wordStartExpression.test(following)) {
        const escaped = /(?<!\\)(?:\\\\)*(\\.)$/u.exec(inside)?.[1];
        const marked =
            escaped === undefined ? /(?:\*|~~)*$/.exec(inside)![0] : "";
        const rest = inside.slice(0, inside.length - marked.length);
        if (marked !== "" && marked[0] !== mark[0]) return text;
        if (punctuationEndExpression.test(rest)) {
            const moved = escaped ?? /[^)`>\]]$/u.exec(rest)?.[0];
            if (marked !== "" || moved === undefined) return text;
            end = moved;
            inside = inside.slice(0, -moved.length);
        }
    }

    const core = inside.trim();
    if (core === "") return `${start}${inside}${end}`;
    start += inside.slice(0, inside.length - inside.trimStart().length);
    end = inside.slice(inside.trimEnd().length) + end;

    return `${start}${mark}${core}${mark}${end}`;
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

    return encodeUnpairedParentheses(url);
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
