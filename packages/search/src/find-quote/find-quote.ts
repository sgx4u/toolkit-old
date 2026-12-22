import type {
    FindQuoteArgumentsType,
    QuoteRangeType,
} from "./find-quote.type.js";

/** A character with its marks, or marks on their own. */
const clusterExpression = /\P{M}\p{M}*|\p{M}+/uy;

/** Text in its comparison form, with the source span of each code unit. */
type FoldedTextType = { folded: string; starts: number[]; ends: number[] };

/**
 * Finds a quoted passage in a source text, to check or highlight a citation.
 *
 * The two texts are compared without case. Any run of white space equals one
 * space, so line breaks do not matter. Curly quotes and guillemets equal
 * straight quotes, typographic dashes equal `-`, `…` equals `...`, and soft
 * hyphens and zero-width characters are ignored. White space around the
 * quote is left out, and so are quote marks around it when the source does
 * not have them. Everything else must be the same: words, accents and
 * punctuation. The result is the first place, as `{ start, end }` in the
 * source, so `text.slice(start, end)` is the passage as the source writes it.
 * A quote that is not there, or an empty one, gives `undefined`. Nothing
 * throws and no input is mutated.
 *
 * @example
 * const text = "He said:\n“We ship  on Friday.”";
 * findQuote({ quote: '"we ship on friday."', text }) // { start: 9, end: 30 }
 * findQuote({ quote: "we ship on Monday", text }) // undefined
 */
export function findQuote({
    quote,
    text,
}: FindQuoteArgumentsType): QuoteRangeType | undefined {
    const source = foldText(text);
    let wanted = foldText(quote).folded.trim();
    let index = wanted === "" ? -1 : source.folded.indexOf(wanted);
    if (index === -1 && /^(["']).*\1$/.test(wanted)) {
        wanted = wanted.slice(1, -1).trim();
        index = wanted === "" ? -1 : source.folded.indexOf(wanted);
    }
    if (index === -1) return undefined;

    return {
        start: source.starts[index] as number,
        end: source.ends[index + wanted.length - 1] as number,
    };
}

/** Writes `text` in its comparison form. */
function foldText(text: string): FoldedTextType {
    const units: string[] = [];
    const starts: number[] = [];
    const ends: number[] = [];
    let index = 0;
    while (index < text.length) {
        clusterExpression.lastIndex = index;
        const cluster = clusterExpression.exec(text)![0];
        const end = index + cluster.length;
        for (const unit of foldCluster(cluster).split("")) {
            if (unit === " " && units[units.length - 1] === " ") continue;
            units.push(unit);
            starts.push(index);
            ends.push(end);
        }
        index = end;
    }

    return { folded: units.join(""), starts, ends };
}

/** The comparison form of one character with its marks. */
function foldCluster(cluster: string): string {
    if (cluster.length === 1 && cluster >= " " && cluster <= "~") {
        return cluster.toLowerCase();
    }

    return cluster
        .normalize("NFC")
        .replace(/[\u00AD\u200B-\u200D\u2060\uFEFF]/g, "")
        .replace(/\s/gu, " ")
        .replace(/[\u2018-\u201B\u2032]/g, "'")
        .replace(/[\u201C-\u201F\u2033\u00AB\u00BB]/g, '"')
        .replace(/[\u2010-\u2015\u2212]/g, "-")
        .replace(/\u2026/g, "...")
        .toLowerCase()
        .replaceAll("ς", "σ");
}
