const mentionCharacterExpression = /^[\p{L}\p{M}\p{N}_]$/u;
const mentionBlockerExpression = /^[\p{L}\p{M}\p{N}_.+-]$/u;

/**
 * Finds `@` mentions in the text.
 *
 * A mention is `@` plus letters, combining marks, digits and underscores.
 * The `@` is included in the result. An `@` that continues an email local
 * part is skipped, so `user@example.com` is not a mention. Matches are
 * returned in order. An input with no mention returns `[]`. Nothing
 * throws and no input is mutated.
 *
 * @example
 * extractMentions("hi @ada and @bob") // ["@ada", "@bob"]
 * extractMentions("user@example.com") // []
 * extractMentions("none") // []
 * @see {@link extractHashtags} Finds hashtags.
 * @see {@link extractEmails} Finds email addresses.
 * @see {@link extractUrls} Finds `http` and `https` URLs.
 */
export function extractMentions(text: string): string[] {
    const results: string[] = [];
    let index = 0;
    while (index < text.length) {
        if (text.charAt(index) !== "@") {
            index += 1;
            continue;
        }

        if (index > 0) {
            const previous = readPreviousCharacter(text, index);
            if (mentionBlockerExpression.test(previous)) {
                index += 1;
                continue;
            }
        }

        const start = index;
        index += 1;
        const bodyStart = index;
        while (index < text.length) {
            const character = readCharacter(text, index);
            if (!mentionCharacterExpression.test(character)) break;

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

/** The code point that ends just before `index`. */
function readPreviousCharacter(text: string, index: number): string {
    return Array.from(text.slice(Math.max(0, index - 2), index)).at(
        -1,
    ) as string;
}
