import { readTextArguments } from "../utils/arguments.util.js";
import { findLiteralMatches } from "../utils/literal-matches.util.js";
import { readLocale } from "../utils/locale.util.js";
import type { HighlightMatchesArgumentsType } from "./highlight-matches.type.js";

const htmlEscapes: Readonly<Record<string, string>> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
};

/**
 * Wraps literal matches of `query` with `prefix` and `suffix`.
 *
 * The call takes the bare text or one arguments object. The query is matched
 * against the original text. When `escapeValue` is true, each text segment is
 * escaped after the match, so the result can be inserted into HTML. The
 * prefix and suffix are inserted as given. `query` is a text or a list of
 * texts; matches never overlap. An empty query wraps nothing. A
 * match that starts or ends inside a grapheme is skipped. The point between
 * `\r` and `\n` still counts as a boundary. `ignoreCase` defaults to `true`.
 * A malformed `locale` is ignored. Nothing throws and no input is mutated.
 *
 * @example
 * highlightMatches({ text: "Hello", query: "ell" }) // "H<mark>ell</mark>o"
 * highlightMatches({ text: "<b>", query: "b" }) // "&lt;<mark>b</mark>&gt;"
 * highlightMatches({ text: "red fox", query: ["red", "fox"] }) // "<mark>red</mark> <mark>fox</mark>"
 * highlightMatches("a<b") // "a&lt;b"
 * highlightMatches({ text: "Hello", query: "h", ignoreCase: false }) // "Hello"
 * @see {@link includes} Reports whether the text contains a search.
 * @see {@link replaceAllOccurrences} Replaces every match of a pattern.
 * @see {@link splitByMatches} Splits the text on the same literal matches.
 */
export function highlightMatches(
    input: string | HighlightMatchesArgumentsType,
): string {
    const {
        text,
        query = "",
        ignoreCase = true,
        locale,
        escapeValue = true,
        prefix = "<mark>",
        suffix = "</mark>",
    } = readTextArguments<HighlightMatchesArgumentsType>(input);

    return wrapMatches({
        source: text,
        query,
        prefix,
        suffix,
        ignoreCase,
        locale: readLocale(locale),
        escapeValue,
    });
}

/**
 * Builds the marked string from the original text.
 */
function wrapMatches({
    source,
    query,
    prefix,
    suffix,
    ignoreCase,
    locale,
    escapeValue,
}: {
    source: string;
    query: string | readonly string[];
    prefix: string;
    suffix: string;
    ignoreCase: boolean;
    locale: string[] | undefined;
    escapeValue: boolean;
}): string {
    const render = (text: string): string =>
        escapeValue ? escapeHtmlMarkup(text) : text;
    const matches = findLiteralMatches({
        text: source,
        queries: typeof query === "string" ? [query] : query,
        ignoreCase,
        locale,
    });
    let result = "";
    let cursor = 0;
    for (const match of matches) {
        result += render(source.slice(cursor, match.start));
        result += prefix;
        result += render(source.slice(match.start, match.end));
        result += suffix;
        cursor = match.end;
    }

    result += render(source.slice(cursor));
    return result;
}

/**
 * Escapes the five ASCII characters that start HTML markup.
 *
 * @example
 * escapeHtmlMarkup(`<a href="x">'`) // "&lt;a href=&quot;x&quot;&gt;&#39;"
 */
function escapeHtmlMarkup(text: string): string {
    let escaped = "";
    for (const character of text) {
        escaped += htmlEscapes[character] ?? character;
    }

    return escaped;
}
