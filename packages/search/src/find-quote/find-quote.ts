import { findOccurrences } from "../utils/find-occurrences.util.js";
import { isInvisibleAt } from "../utils/invisible-characters.util.js";
import {
    clusterExpression,
    foldCase,
    foldWidth,
    isUnspacedWord,
} from "../utils/search-words.util.js";
import type {
    FindQuoteArgumentsType,
    QuoteRangeType,
} from "./find-quote.type.js";

/**
 * Two sides of a point that is inside a word or a number, written with a line
 * break at the point.
 */
const insideWordExpression =
    /[\p{L}\p{N}]\p{M}*'?\n[\p{L}\p{M}\p{N}]|[\p{L}\p{N}]\p{M}*\n'[\p{L}\p{N}]|\p{N}[.,]\n\p{N}|\p{N}\n[.,]\p{N}/u;

/** Text in its comparison form, with the source span of each code unit. */
type FoldedTextType = { folded: string; starts: number[]; ends: number[] };

/**
 * Finds a quoted passage in a source text, to check or highlight a citation.
 *
 * The two texts are compared without case. Any run of white space equals one
 * space, so line breaks do not matter. Curly quotes and single or double
 * guillemets equal straight quotes, the modifier apostrophe `ʼ` equals `'`, typographic
 * dashes equal `-`, `…` equals `...`, full-width letters and digits equal
 * ordinary ones. Soft
 * hyphens, word joiners, zero-width joiners outside emoji, zero-width
 * non-joiners and no-break spaces of no width are skipped, and a zero-width
 * space equals a space. White space around the
 * quote is left out, and so are quote marks around it when the source does
 * not have them. Everything else must be the same: words, accents and
 * punctuation. The quote matches whole words: where it begins or ends with a
 * letter or a digit, it does not stop inside a word or a number of the
 * source, so `we can` is not in `we cannot`. Chinese, Japanese, Thai and
 * other scripts written without spaces need no such break. The result is the
 * first place, as `{ start, end }` in the source, so
 * `text.slice(start, end)` is the passage as the source writes it.
 * A quote that is not there, or an empty one, gives `undefined`. Nothing
 * throws and no input is mutated.
 *
 * @example
 * const text = "He said:\n“We ship  on Friday.”";
 * findQuote({ quote: '"we ship on friday."', text }) // { start: 9, end: 30 }
 * findQuote({ quote: "we ship on Monday", text }) // undefined
 * findQuote({ quote: "we ship on Fri", text }) // undefined
 */
export function findQuote({
    quote,
    text,
}: FindQuoteArgumentsType): QuoteRangeType | undefined {
    const source = foldText(text);
    let wanted = foldText(quote).folded.trim();
    let index = findWholeWords(source.folded, wanted);
    if (index === -1 && /^(["']).*\1$/.test(wanted)) {
        wanted = wanted.slice(1, -1).trim();
        index = findWholeWords(source.folded, wanted);
    }
    if (index === -1) return undefined;

    return {
        start: source.starts[index] as number,
        end: source.ends[index + wanted.length - 1] as number,
    };
}

/** The first place of `wanted` that cuts no word, or `-1`. */
function findWholeWords(folded: string, wanted: string): number {
    if (wanted === "") return -1;

    for (const index of findOccurrences(folded, wanted)) {
        const end = index + wanted.length;
        if (!cutsWord(folded, index) && !cutsWord(folded, end)) return index;
    }

    return -1;
}

/** Whether the point before `index` of `folded` is inside a word. */
function cutsWord(folded: string, index: number): boolean {
    // Enough for a character with its marks on each side.
    const left = folded.slice(Math.max(0, index - 8), index);
    const right = folded.slice(index, index + 8);
    if (!insideWordExpression.test(`${left}\n${right}`)) return false;

    const last = Array.from(left).pop()!;
    const first = String.fromCodePoint(right.codePointAt(0)!);

    return !isUnspacedWord(last) && !isUnspacedWord(first);
}

/** Writes `text` in its comparison form. */
function foldText(text: string): FoldedTextType {
    const units: string[] = [];
    const starts: number[] = [];
    const ends: number[] = [];
    for (const { 0: cluster, index } of text.matchAll(clusterExpression)) {
        const end = index + cluster.length;
        // An invisible character starts a cluster; its marks are still read.
        const visible = isInvisibleAt(text, index) ? cluster.slice(1) : cluster;
        for (const unit of foldCluster(visible).split("")) {
            if (unit === " " && units[units.length - 1] === " ") continue;
            units.push(unit);
            starts.push(index);
            ends.push(end);
        }
    }

    return { folded: units.join(""), starts, ends };
}

/** The comparison form of one character with its marks. */
function foldCluster(cluster: string): string {
    if (cluster.length === 1 && cluster >= " " && cluster <= "~") {
        return cluster.toLowerCase();
    }

    const plain = foldWidth(cluster)
        .normalize("NFC")
        .replace(/[\s\u200B]/gu, " ")
        .replace(/[\u02BC\u2018-\u201B\u2032]/g, "'")
        .replace(/[\u201C-\u201F\u2033\u00AB\u00BB\u2039\u203A]/g, '"')
        .replace(/[\u2010-\u2015\u2212]/g, "-")
        .replace(/\u2026/g, "...");

    return foldCase(plain);
}
