const slugStart = /^[\p{Ll}\p{Lm}\p{Lo}\p{Nd}]$/u;
const slugContinue = /^[\p{Ll}\p{Lm}\p{Lo}\p{M}\p{Nd}]$/u;

/**
 * Reports whether the text is a slug.
 *
 * A slug is parts joined by single hyphens. Each part starts with a
 * lowercase or caseless letter or a decimal digit of any script, and marks
 * may follow, so `café-au-lait` and `日本-語` pass. Uppercase and titlecase
 * letters, underscores, a leading or trailing hyphen, a double hyphen and
 * a part that starts with a mark give `false`. Empty text gives `false`.
 * Nothing throws and no input is mutated.
 *
 * @example
 * isSlug("hello-world") // true
 * isSlug("café-au-lait") // true
 * isSlug("-a") // false
 * isSlug("A") // false
 * @see {@link isAlpha} Checks that text is letters, with no hyphen rule.
 */
export function isSlug(text: string): boolean {
    if (text.length === 0) return false;

    const parts = text.split("-");
    for (const part of parts) {
        if (!isSlugPart(part)) return false;
    }

    return true;
}

/** Whether `part` is one hyphen-separated piece of a slug. */
function isSlugPart(part: string): boolean {
    if (part.length === 0) return false;

    const characters = Array.from(part);
    if (!slugStart.test(characters[0] as string)) return false;

    for (let index = 1; index < characters.length; index += 1) {
        if (!slugContinue.test(characters[index] as string)) return false;
    }

    return true;
}
