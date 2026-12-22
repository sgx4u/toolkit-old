import { readAcceptLanguage } from "../utils/accept-language.util.js";
import type { NegotiateLanguageArgumentsType } from "./negotiate-language.type.js";

/**
 * Picks the best supported language for an `Accept-Language` header.
 *
 * Ranges are tried from highest quality to lowest, ties in header order.
 * For each range: an exact match, ignoring case; then a supported tag
 * that the range is a prefix of at a `-` boundary, the first such in
 * `supported` order (`en` picks `en-US`); then the range cut back one
 * subtag at a time, exact matches only (`en-GB` picks `en`, never a
 * sibling such as `en-US`). A `q=0` range excludes the
 * supported tags equal to it or starting with it at a `-` boundary, at
 * every step and for `*`: `en;q=0` excludes `en` and `en-US`, while
 * `en-US;q=0` excludes `en-US` and leaves `en`. A later
 * range with a higher quality does not lift that exclusion. `*` picks
 * the first supported tag not excluded by a `q=0` range. The result is
 * the tag as written in `supported`. No match returns `undefined`.
 *
 * Prefix expansion follows `negotiator`. Cutting a range back follows
 * `@formatjs/intl-localematcher` with `lookup`. `lookup` alone does not
 * let `en` pick `en-US`. Ranges are tried in quality order, so `en-GB, fr`
 * with supported `en` and `fr` picks `en`, while `negotiator` may pick
 * `fr` by supported-tag score. `*` is tried in that same quality order.
 * Nothing throws and no input is mutated.
 *
 * @example
 * negotiateLanguage({ header: "en", supported: ["en-US", "fr"] }) // "en-US"
 * negotiateLanguage({ header: "en-GB", supported: ["en", "de"] }) // "en"
 * negotiateLanguage({ header: "de", supported: ["en"] }) // undefined
 * @see {@link parseAcceptLanguage} Lists the ranges of a header.
 */
export function negotiateLanguage({
    header,
    supported,
}: NegotiateLanguageArgumentsType): string | undefined {
    if (supported.length === 0) return undefined;

    const ranges = readAcceptLanguage(header, true);
    const excluded = ranges.filter((range) => range.quality === 0);
    for (const range of ranges) {
        if (range.quality === 0) continue;
        if (range.tag === "*") {
            const picked = firstSupported(supported, excluded);
            if (picked !== undefined) return picked;
            continue;
        }

        const matched = matchRange(
            range.tag,
            supported.filter((tag) => !isExcluded(tag, excluded)),
        );
        if (matched !== undefined) return matched;
    }

    return undefined;
}

/** The first supported tag that `range` selects, or `undefined`. */
function matchRange(
    range: string,
    supported: readonly string[],
): string | undefined {
    const lowered = range.toLowerCase();
    for (const tag of supported) {
        if (tag.toLowerCase() === lowered) return tag;
    }
    for (const tag of supported) {
        if (isPrefixAtBoundary(lowered, tag.toLowerCase())) return tag;
    }

    let candidate = lowered;
    while (candidate.includes("-")) {
        candidate = candidate.slice(0, candidate.lastIndexOf("-"));
        for (const tag of supported) {
            if (tag.toLowerCase() === candidate) return tag;
        }
    }

    return undefined;
}

/** Whether `range` is a prefix of `tag` at a `-` boundary. */
function isPrefixAtBoundary(range: string, tag: string): boolean {
    return tag.startsWith(`${range}-`);
}

/** The first supported tag not excluded by a `q=0` range. */
function firstSupported(
    supported: readonly string[],
    excluded: readonly { tag: string }[],
): string | undefined {
    for (const tag of supported) {
        if (!isExcluded(tag, excluded)) return tag;
    }

    return undefined;
}

/** Whether a `q=0` range excludes `tag`. */
function isExcluded(
    tag: string,
    excluded: readonly { tag: string }[],
): boolean {
    for (const range of excluded) {
        if (range.tag === "*") return true;
        // A `q=0` range excludes itself and the tags it is a prefix of, and
        // is not cut back, so `en-US;q=0` leaves `en` usable.
        const rangeTag = range.tag.toLowerCase();
        const candidate = tag.toLowerCase();
        if (candidate === rangeTag || candidate.startsWith(`${rangeTag}-`)) {
            return true;
        }
    }

    return false;
}
