import { readTextArguments } from "../utils/arguments.util.js";
import {
    createBoundaryTest,
    findWholeGraphemeMatch,
} from "../utils/grapheme-match.util.js";
import { readLocale } from "../utils/locale.util.js";
import { escapeHtmlMarkup } from "../utils/html.util.js";
import { foldSearchText } from "../utils/search.util.js";
import type { HighlightMatchesArgumentsType } from "./highlight-matches.type.js";

/**
 * Wraps literal matches of `query` with `prefix` and `suffix`.
 *
 * The call takes the bare text or one arguments object. The query is matched
 * against the original text. When `escapeValue` is true, each text segment is
 * escaped after the match, so the result can be inserted into HTML. The
 * prefix and suffix are inserted as given. An empty query wraps nothing. A
 * match that starts or ends inside a grapheme is skipped. The point between
 * `\r` and `\n` still counts as a boundary. `ignoreCase` defaults to `true`.
 * A malformed `locale` is ignored. Nothing throws and no input is mutated.
 *
 * @example
 * highlightMatches({ text: "Hello", query: "ell" }) // "H<mark>ell</mark>o"
 * highlightMatches({ text: "<b>", query: "b" }) // "&lt;<mark>b</mark>&gt;"
 * highlightMatches("a<b") // "a&lt;b"
 * highlightMatches({ text: "Hello", query: "h", ignoreCase: false }) // "Hello"
 * @see {@link includes} Reports whether the text contains a search.
 * @see {@link replaceAllOccurrences} Replaces every match of a pattern.
 * @see {@link escapeHtml} Escapes the five ASCII characters that start HTML markup.
 * @see {@link findFuzzyMatches} Returns matched ranges of a fuzzy query.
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
    query: string;
    prefix: string;
    suffix: string;
    ignoreCase: boolean;
    locale: string[] | undefined;
    escapeValue: boolean;
}): string {
    const render = (text: string): string =>
        escapeValue ? escapeHtmlMarkup(text) : text;
    if (query.length === 0) return render(source);

    const folded = foldSearchText(source, ignoreCase, locale);
    const search = foldSearchText(query, ignoreCase, locale);
    let result = "";
    let cursor = 0;
    const isBoundary = createBoundaryTest(source);
    let index = findWholeGraphemeMatch({
        haystack: folded,
        search,
        fromIndex: 0,
        fromEnd: false,
        isBoundary,
    });
    while (index !== -1) {
        const end = index + search.length;
        result += render(source.slice(cursor, index));
        result += prefix;
        result += render(source.slice(index, end));
        result += suffix;
        cursor = end;
        index = findWholeGraphemeMatch({
            haystack: folded,
            search,
            fromIndex: cursor,
            fromEnd: false,
            isBoundary,
        });
    }

    result += render(source.slice(cursor));
    return result;
}
