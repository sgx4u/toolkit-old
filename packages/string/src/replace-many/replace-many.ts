import { createBoundaryTest } from "../utils/grapheme-match.util.js";
import { readLocale } from "../utils/locale.util.js";
import { foldSearchText } from "../utils/search.util.js";
import type { ReplaceManyArgumentsType } from "./replace-many.type.js";

/** One search and the text that replaces it. */
type SearchPairType = { length: number; replacement: string };

/** One state of the automaton that reads the text from its end. */
type SearchNodeType = {
    next: Map<string, SearchNodeType>;
    /** The state of the longest shorter text that can still match. */
    fail: SearchNodeType | undefined;
    /** The search that starts here. */
    match: SearchPairType | undefined;
    /** The nearest state after `fail` that has a `match`. */
    shorter: SearchNodeType | undefined;
};

/**
 * Replaces many search texts in one pass over the original.
 *
 * The text is read from left to right, and at one position the longest search
 * that matches wins. A replacement is never searched again, so two words can
 * be swapped. An empty search is ignored. `$` in a replacement is literal. A
 * match that starts or ends inside a grapheme is skipped, except that the
 * point between `\r` and `\n` still counts as a boundary. The time grows with
 * the length of the text and not with the number of searches. Nothing throws
 * and no input is mutated.
 *
 * @example
 * replaceMany({ text: "cat catalog", replacements: { cat: "dog", catalog: "list" } })
 * // "dog list"
 * replaceMany({ text: "a$b", replacements: [["$", "x"]] }) // "axb"
 * @see {@link replaceAllOccurrences} Replaces every match of one pattern.
 * @see {@link includesAny} Reports whether any search appears.
 */
export function replaceMany({
    text,
    replacements,
    ignoreCase = false,
    locale,
}: ReplaceManyArgumentsType): string {
    const tags = readLocale(locale);
    const pairs = readReplacementPairs(replacements);
    if (pairs.length === 0) return text;

    const longestAt = findLongestMatches(
        foldSearchText(text, ignoreCase, tags),
        buildSearchAutomaton(pairs, ignoreCase, tags),
    );
    const isBoundary = createBoundaryTest(text);

    let result = "";
    let kept = 0;
    let cursor = 0;
    while (cursor < text.length) {
        let node = longestAt[cursor];
        if (node !== undefined && !isBoundary(cursor)) node = undefined;
        while (
            node?.match !== undefined &&
            !isBoundary(cursor + node.match.length)
        ) {
            node = node.shorter;
        }
        if (node?.match === undefined) {
            cursor += 1;
            continue;
        }

        result += text.slice(kept, cursor) + node.match.replacement;
        cursor += node.match.length;
        kept = cursor;
    }

    return result + text.slice(kept);
}

/** Reads pairs or a record into a list, dropping empty searches. */
function readReplacementPairs(
    replacements: ReplaceManyArgumentsType["replacements"],
): (readonly [string, string])[] {
    const pairs = Array.isArray(replacements)
        ? (replacements as readonly (readonly [string, string])[])
        : Object.entries(replacements as Readonly<Record<string, string>>);

    return pairs.filter(([search]) => search.length > 0);
}

/**
 * Builds an Aho-Corasick automaton of the searches, each written backwards.
 * Reading the text from its end then gives, at every index, the longest
 * search that starts there.
 */
function buildSearchAutomaton(
    pairs: readonly (readonly [string, string])[],
    ignoreCase: boolean,
    locale: string[] | undefined,
): SearchNodeType {
    const root = createSearchNode();
    for (const [search, replacement] of pairs) {
        const folded = foldSearchText(search, ignoreCase, locale);
        let node = root;
        for (let index = folded.length - 1; index >= 0; index -= 1) {
            const character = folded.charAt(index);
            let next = node.next.get(character);
            if (next === undefined) {
                next = createSearchNode();
                node.next.set(character, next);
            }
            node = next;
        }
        node.match = { length: folded.length, replacement };
    }

    // Shorter states come first, so `fail` is ready before it is followed.
    const queue: SearchNodeType[] = [root];
    for (const node of queue) {
        for (const [character, child] of node.next) {
            let fail = node.fail;
            while (fail !== undefined && !fail.next.has(character)) {
                fail = fail.fail;
            }
            child.fail = fail?.next.get(character) ?? root;
            child.shorter =
                child.fail.match === undefined
                    ? child.fail.shorter
                    : child.fail;
            queue.push(child);
        }
    }

    return root;
}

/** An empty automaton state. */
function createSearchNode(): SearchNodeType {
    return {
        next: new Map(),
        fail: undefined,
        match: undefined,
        shorter: undefined,
    };
}

/** The state of the longest search that starts at each index of `text`. */
function findLongestMatches(
    text: string,
    root: SearchNodeType,
): (SearchNodeType | undefined)[] {
    const longestAt: (SearchNodeType | undefined)[] = Array.from({
        length: text.length,
    });
    let node = root;
    for (let index = text.length - 1; index >= 0; index -= 1) {
        const character = text.charAt(index);
        while (node.fail !== undefined && !node.next.has(character)) {
            node = node.fail;
        }
        node = node.next.get(character) ?? root;
        longestAt[index] = node.match === undefined ? node.shorter : node;
    }

    return longestAt;
}
