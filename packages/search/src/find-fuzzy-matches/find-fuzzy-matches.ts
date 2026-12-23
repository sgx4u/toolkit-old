import { removeDiacritics, splitGraphemes } from "@sgx4u/string-toolkit";
import { toCount } from "../utils/count.util.js";
import {
    foldCase,
    foldWidth,
    isUnspacedWord,
} from "../utils/search-words.util.js";
import type {
    FindFuzzyMatchesArgumentsType,
    FuzzyMatchRangeType,
    FuzzyMatchType,
} from "./find-fuzzy-matches.type.js";

/** The most query-by-candidate cells the best alignment may fill. */
const maximumFuzzyCells = 1_000_000;

const letterOrDigitExpression = /^[\p{L}\p{N}]/u;

/** Lower than any score, so that no alignment starts there. */
const unreachable = -1e9;

/**
 * Finds candidates whose characters contain the query in order, best first.
 *
 * The score prefers characters at a word start or at a capital in camelCase,
 * characters in a row, an early match and a short candidate. A word also
 * starts where a script written without spaces, such as Japanese, meets
 * another. Full-width letters and digits are ordinary ones. Compare scores of
 * one query only. The characters are matched where they give the highest
 * score; a candidate whose length times the length of the query passes
 * 1,000,000 takes the first place of each character instead. `ranges` are
 * half-open UTF-16 spans of the candidate, for highlighting. An empty query
 * matches every candidate with score `0`. Candidates with equal scores keep
 * their order. Nothing throws and no input is mutated.
 *
 * @example
 * findFuzzyMatches({ query: "gco", candidates: ["git checkout", "grep"] }).map((match) => match.text)
 * // ["git checkout"]
 * findFuzzyMatches({ query: "zz", candidates: ["git checkout"] }) // []
 * @see {@link findClosestMatches} Ranks candidates by edit similarity.
 * @see {@link searchItems} Searches the fields of objects, with typos.
 */
export function findFuzzyMatches({
    query,
    candidates,
    limit,
    ignoreCase = true,
    ignoreDiacritics = true,
}: FindFuzzyMatchesArgumentsType): FuzzyMatchType[] {
    const fold = (text: string): string[] =>
        foldFuzzyUnits(text, ignoreCase, ignoreDiacritics);
    const queryUnits = fold(query);
    const matches: FuzzyMatchType[] = [];
    for (const [index, text] of candidates.entries()) {
        const match = matchCandidate({ queryUnits, text, index, fold });
        if (match !== undefined) matches.push(match);
    }
    // The sort is stable, so equal scores keep the order of the candidates.
    matches.sort((left, right) => right.score - left.score);

    return limit === undefined ? matches : matches.slice(0, toCount(limit));
}

/** Splits text into graphemes without their case and Latin diacritics. */
function foldFuzzyUnits(
    text: string,
    ignoreCase: boolean,
    ignoreDiacritics: boolean,
): string[] {
    if (!/\P{ASCII}/u.test(text)) {
        return splitGraphemes(ignoreCase ? text.toLowerCase() : text);
    }

    return splitGraphemes(text).map((unit) => {
        // Composed, so Korean written in parts equals its syllables.
        const composed = foldWidth(unit).normalize("NFC");
        const plain = ignoreDiacritics ? removeDiacritics(composed) : composed;

        return ignoreCase ? foldCase(plain) : plain;
    });
}

/** Scores one candidate, or `undefined` when it does not hold the query. */
function matchCandidate({
    queryUnits,
    text,
    index,
    fold,
}: {
    queryUnits: readonly string[];
    text: string;
    index: number;
    fold: (text: string) => string[];
}): FuzzyMatchType | undefined {
    if (queryUnits.length === 0) return { text, index, score: 0, ranges: [] };

    const folded = fold(text);
    const firstPositions = findFirstPositions(queryUnits, folded);
    if (firstPositions === undefined) return undefined;

    const units = splitGraphemes(text);
    const bonuses = units.map((_, position) => readUnitBonus(units, position));
    const positions =
        queryUnits.length * units.length > maximumFuzzyCells
            ? firstPositions
            : findBestPositions(queryUnits, folded, bonuses);

    return {
        text,
        index,
        score:
            scorePositions(positions, bonuses) +
            Math.max(0, 24 - units.length) +
            (queryUnits.length === units.length ? 20 : 0),
        ranges: readRanges(positions, units),
    };
}

/** The first place of each query unit in order, or `undefined`. */
function findFirstPositions(
    queryUnits: readonly string[],
    folded: readonly string[],
): number[] | undefined {
    const positions: number[] = [];
    let from = 0;
    for (const unit of queryUnits) {
        const position = folded.indexOf(unit, from);
        if (position === -1) return undefined;
        positions.push(position);
        from = position + 1;
    }

    return positions;
}

/** The score of a match at `position`, whatever is matched before it. */
function readUnitBonus(units: readonly string[], position: number): number {
    const current = units[position] as string;
    const previous = units[position - 1];
    if (previous === undefined) return 28;
    // A word starts after a separator, and where a script without spaces
    // meets another.
    if (
        !letterOrDigitExpression.test(previous) ||
        isUnspacedWord(previous) !== isUnspacedWord(current)
    ) {
        return 26;
    }

    const startsCapital =
        previous === previous.toLowerCase() &&
        current !== current.toLowerCase();

    return startsCapital ? 26 : 16;
}

/**
 * The places of the query units with the highest score.
 *
 * `scores[position]` is the best score of the units so far when the last one
 * is matched at `position`, and `previousPositions` keeps where the unit
 * before it is then matched.
 */
function findBestPositions(
    queryUnits: readonly string[],
    folded: readonly string[],
    bonuses: readonly number[],
): number[] {
    const width = folded.length;
    const previousPositions = new Int32Array(queryUnits.length * width);
    let scores: number[] = [];
    for (const [queryIndex, unit] of queryUnits.entries()) {
        const nextScores: number[] = [];
        // The best place before the one just left of `position`, whose score
        // falls by one for each unit that is passed over.
        let gapScore = unreachable;
        let gapPosition = -1;
        for (let position = 0; position < width; position += 1) {
            const rowIndex = queryIndex * width + position;
            const inRow = (scores[position - 1] ?? unreachable) + 8;
            let before = Math.max(inRow, gapScore);
            if (queryIndex === 0) before = -readLeadPenalty(position);
            previousPositions[rowIndex] =
                inRow >= gapScore ? position - 1 : gapPosition;
            nextScores.push(
                folded[position] === unit && before > unreachable / 2
                    ? before + (bonuses[position] as number)
                    : unreachable,
            );

            gapScore -= 1;
            const skipped = (scores[position - 1] ?? unreachable) - 1;
            if (skipped > gapScore) {
                gapScore = skipped;
                gapPosition = position - 1;
            }
        }
        scores = nextScores;
    }

    const positions: number[] = [];
    let position = scores.indexOf(
        scores.reduce((best, score) => Math.max(best, score), unreachable),
    );
    for (let row = queryUnits.length - 1; row >= 0; row -= 1) {
        positions.push(position);
        position = previousPositions[row * width + position] as number;
    }

    return positions.reverse();
}

/**
 * What the units before the first match cost. The cost stops growing, so a
 * compact match late in a candidate still wins over a loose early one.
 */
function readLeadPenalty(position: number): number {
    return Math.min(position, 8);
}

/** The score of the chosen places: a gap costs one for each unit in it. */
function scorePositions(
    positions: readonly number[],
    bonuses: readonly number[],
): number {
    let score = -readLeadPenalty(positions[0] as number);
    for (const [index, position] of positions.entries()) {
        score += bonuses[position] as number;
        if (index === 0) continue;

        const gap = position - (positions[index - 1] as number) - 1;
        score += gap === 0 ? 8 : -gap;
    }

    return score;
}

/** The code-unit spans of the places, with neighbours joined. */
function readRanges(
    positions: readonly number[],
    units: readonly string[],
): FuzzyMatchRangeType[] {
    const ranges: FuzzyMatchRangeType[] = [];
    let unitIndex = 0;
    let start = 0;
    for (const position of positions) {
        for (; unitIndex < position; unitIndex += 1) {
            start += (units[unitIndex] as string).length;
        }
        const end = start + (units[position] as string).length;
        const last = ranges[ranges.length - 1];
        if (last?.end === start) last.end = end;
        else ranges.push({ start, end });
    }

    return ranges;
}
