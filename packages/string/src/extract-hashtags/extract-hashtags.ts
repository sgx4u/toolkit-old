const tagCharacterExpression = /^[\p{L}\p{M}\p{N}_]$/u;

/**
 * Finds hashtags in the text.
 *
 * A hashtag is `#` plus letters, combining marks, digits or underscores.
 * The `#` is included in the result. A second `#` in `##tag` does not
 * start a tag. Matches are returned in order. An input with no hashtag
 * returns `[]`. Nothing throws and no input is mutated.
 *
 * @example
 * extractHashtags("#Hello #2") // ["#Hello", "#2"]
 * extractHashtags("none") // []
 * @see {@link extractMentions} Finds `@` mentions.
 * @see {@link extractEmails} Finds email addresses.
 * @see {@link extractUrls} Finds `http` and `https` URLs.
 */
export function extractHashtags(text: string): string[] {
    const results: string[] = [];
    let index = 0;
    while (index < text.length) {
        if (
            text.charAt(index) !== "#" ||
            (index > 0 && text.charAt(index - 1) === "#")
        ) {
            index += 1;
            continue;
        }

        const start = index;
        index += 1;
        const bodyStart = index;
        while (index < text.length) {
            const character = readCharacter(text, index);
            if (!tagCharacterExpression.test(character)) break;

            index += character.length;
        }
        if (index === bodyStart) continue;

        results.push(text.slice(start, index));
    }

    return results;
}

/** The code point at `index`, as one or two code units. */
function readCharacter(text: string, index: number): string {
    return String.fromCodePoint(text.codePointAt(index) as number);
}
