import { parseHtml } from "../parse-html/parse-html.js";
import type {
    HtmlElementNodeType,
    HtmlNodeType,
} from "../parse-html/parse-html.type.js";
import { readUrlScheme } from "../utils/url-scheme.util.js";
import type {
    ExtractHtmlMetadataArgumentsType,
    HtmlMetadataType,
} from "./extract-html-metadata.type.js";

/** The longest `<base href>` that is used. */
const maximumBaseLength = 2000;

/**
 * Reads the title, description, picture and other page details of HTML, as a
 * link preview needs them.
 *
 * The call takes the HTML or one arguments object. Open Graph tags come first,
 * then Twitter tags, then `<title>` and the plain meta tags, and the first tag
 * with a value counts. Text is decoded and trimmed, with whitespace collapsed
 * to one space. A page with none of these gives `{}`.
 *
 * With `baseUrl`, `image`, `icon` and `canonicalUrl` are resolved against it,
 * and against the `<base href>` of the page when there is one of at most 2,000
 * characters. An address with
 * a scheme other than `http` or `https`, such as `javascript:` or `data:`, is
 * passed over, and with a base so is one that cannot be read, such as
 * `http://[bad`. Without a base, a relative address stays as written.
 *
 * Every value comes from the page: escape it before it goes into HTML, and
 * check an address before a server fetches it. Nothing throws.
 *
 * @example
 * extractHtmlMetadata('<title>Docs</title><meta name="description" content="How to">') // { title: "Docs", description: "How to" }
 * extractHtmlMetadata({ html: '<meta property="og:image" content="/a.png">', baseUrl: "https://a.com/p" }) // { image: "https://a.com/a.png" }
 * @see {@link findHtmlElements} Finds other tags.
 * @see {@link escapeHtml} Makes a value safe to show.
 */
export function extractHtmlMetadata(
    input: string | ExtractHtmlMetadataArgumentsType,
): HtmlMetadataType {
    const { html, baseUrl }: ExtractHtmlMetadataArgumentsType =
        typeof input === "string" ? { html: input } : input;
    const values = new Map<string, string[]>();
    collectValues(parseHtml(html), values);
    const base = resolveBase(values.get("<base>")?.[0], baseUrl);
    const text = (...keys: string[]): string | undefined =>
        keys
            .flatMap((key) => values.get(key) ?? [])
            .map((value) => value.replaceAll(/\s+/g, " ").trim())
            .find((value) => value !== "");
    const address = (...keys: string[]): string | undefined => {
        for (const key of keys) {
            for (const value of values.get(key) ?? []) {
                const resolved = resolveAddress(value.trim(), base);
                if (resolved !== undefined) return resolved;
            }
        }

        return undefined;
    };
    const metadata: Record<keyof HtmlMetadataType, string | undefined> = {
        title: text("og:title", "twitter:title", "<title>"),
        description: text(
            "og:description",
            "twitter:description",
            "description",
        ),
        image: address(
            "og:image",
            "og:image:url",
            "og:image:secure_url",
            "twitter:image",
            "twitter:image:src",
        ),
        siteName: text("og:site_name", "application-name"),
        canonicalUrl: address("og:url", "<canonical>"),
        icon: address("<icon>", "<apple-touch-icon>"),
        language: text("<lang>", "og:locale")?.replaceAll("_", "-"),
        type: text("og:type"),
    };

    return Object.fromEntries(
        Object.entries(metadata).filter(([, value]) => value !== undefined),
    );
}

/**
 * Gathers what the tags of the page say, in document order. A meta tag is
 * kept under its name, and another tag under a key in angle brackets, so a
 * meta tag named `title` is not taken for `<title>`.
 */
function collectValues(
    nodes: readonly HtmlNodeType[],
    values: Map<string, string[]>,
): void {
    for (const node of nodes) {
        // A `title` in a picture or a template is not the title of the page.
        if (
            node.type !== "element" ||
            node.name === "svg" ||
            node.name === "template"
        ) {
            continue;
        }

        for (const [key, value] of readTag(node)) {
            const list = values.get(key);
            if (list === undefined) values.set(key, [value]);
            else list.push(value);
        }
        collectValues(node.children, values);
    }
}

/** The keys and values one element gives. */
function readTag({
    name,
    attributes,
    children,
}: HtmlElementNodeType): [string, string][] {
    const { property, name: metaName, content, rel, href, lang } = attributes;
    if (name === "meta" && content !== undefined) {
        const key = (property ?? metaName)?.toLowerCase();

        return key === undefined ? [] : [[key, content]];
    }
    if (name === "link" && href !== undefined && rel !== undefined) {
        return rel
            .toLowerCase()
            .split(/\s+/)
            .filter((token) =>
                ["canonical", "icon", "apple-touch-icon"].includes(token),
            )
            .map((token) => [`<${token}>`, href]);
    }
    if (name === "title") {
        const [child] = children;

        return child?.type === "text" ? [["<title>", child.text]] : [];
    }
    if (name === "base" && href !== undefined) return [["<base>", href]];
    if (name === "html" && lang !== undefined) return [["<lang>", lang]];

    return [];
}

/**
 * The address relative ones are read against. A very long `<base href>` is
 * passed over, as it is read again for every address.
 */
function resolveBase(
    href: string | undefined,
    baseUrl: string | undefined,
): string | undefined {
    if (baseUrl === undefined || href === undefined) return baseUrl;
    if (href.length > maximumBaseLength) return baseUrl;

    return resolveAddress(href, baseUrl) ?? baseUrl;
}

/** An `http`, `https` or relative address, resolved when there is a base. */
function resolveAddress(
    value: string,
    base: string | undefined,
): string | undefined {
    // Refused before the base is read, so many refused tags cost no more.
    const scheme = readUrlScheme(value);
    const isWeb =
        scheme === undefined || scheme === "http" || scheme === "https";
    if (value === "" || !isWeb) return undefined;

    if (base === undefined) return value;
    if (URL.canParse(value, base)) return new URL(value, base).href;

    // With a base that cannot be read itself, nothing can be resolved.
    return URL.canParse(base) ? undefined : value;
}
