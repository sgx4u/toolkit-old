import { maskCode, maskComments } from "../../utils/mask-code.util.js";

/**
 * Lists what `#…` can point to in a Markdown page: every `id` and `name`
 * written in HTML, and the anchor GitHub gives each `#` heading.
 */
export function listAnchors(text: string): Set<string> {
    const masked = maskComments(maskCode(text));
    const anchors = new Set(
        [
            ...masked.matchAll(
                /<[a-z][^<>]*?\b(?:id|name)=["']([^"']+)["']/giu,
            ),
        ].map(([, id]) => id as string),
    );

    const lines = text.split("\n");
    const counts = new Map<string, number>();
    for (const [index, maskedLine] of masked.split("\n").entries()) {
        // The masked line says it is a heading; the written one has its code.
        if (/^ {0,3}#{1,6}[ \t]/u.test(maskedLine)) {
            const slug = toSlug(lines[index] as string);
            const count = counts.get(slug) ?? 0;
            counts.set(slug, count + 1);
            anchors.add(count === 0 ? slug : `${slug}-${count}`);
        }
    }

    return anchors;
}

const ENTITIES: Readonly<Record<string, string>> = {
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&#39;": "'",
};

/**
 * A code span, a link or image with its text, an HTML entity or an HTML tag,
 * whichever starts first.
 */
const INLINE =
    /((?<!`)(`+)(?!`).+?(?<!`)\2(?!`))|!?\[((?:`[^`]*`|[^\]`])*)\]\([^)]*\)|(&(?:amp|lt|gt|quot|#39);)|<[^<>]*>/gu;

/**
 * The anchor GitHub makes from a heading: lower case, spaces as hyphens, and no
 * other punctuation.
 */
function toSlug(heading: string): string {
    return toShownText(
        heading
            .replace(/^ {0,3}#{1,6}[ \t]+/u, "")
            .replace(/[ \t]+#*[ \t]*$/u, ""),
    )
        .toLowerCase()
        .replaceAll(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, "")
        .replaceAll(" ", "-");
}

/**
 * The text a reader sees: a link's text without its address, an entity as its
 * character and no HTML tag. A code span is shown as written.
 */
function toShownText(markdown: string): string {
    return markdown.replaceAll(
        INLINE,
        (
            _match,
            code: string | undefined,
            _ticks,
            linkText: string | undefined,
            entity: string | undefined,
        ) =>
            code ??
            (linkText === undefined
                ? (ENTITIES[entity ?? ""] ?? "")
                : toShownText(linkText)),
    );
}
