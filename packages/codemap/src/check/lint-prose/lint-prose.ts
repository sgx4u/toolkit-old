import type { CodemapConfigType } from "../../config/load-config/load-config.type.js";
import { splitSentences } from "../split-sentences/split-sentences.js";

/**
 * Checks one note field against the prose rules: one sentence, at most
 * `maxSentenceLength` characters, and none of the `forbid` texts.
 */
export function lintProse(options: {
    text: string;
    prose: CodemapConfigType["prose"];
}): string[] {
    const { prose } = options;
    const text = options.text.trim();
    const reasons: string[] = [];

    const { length } = [...text];
    if (length > prose.maxSentenceLength) {
        reasons.push(
            `${length} characters, at most ${prose.maxSentenceLength} allowed`,
        );
    }

    const sentences = splitSentences(text).length;
    if (sentences > 1) {
        reasons.push(`${sentences} sentences, only one allowed`);
    }

    for (const forbidden of prose.forbid) {
        const searched =
            forbidden === ";"
                ? text.replaceAll(/(?<=\p{L}); (?=\p{L})/gu, " ")
                : text;
        if (searched.includes(forbidden)) {
            reasons.push(`contains "${forbidden}"`);
        }
    }

    return reasons;
}
