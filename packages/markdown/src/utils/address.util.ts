/**
 * The address with its parentheses percent-encoded when one has no partner,
 * which would end a link early.
 *
 * @example
 * encodeUnpairedParentheses("a(b)") // "a(b)"
 * encodeUnpairedParentheses("a)") // "a%29"
 */
export function encodeUnpairedParentheses(url: string): string {
    let open = 0;
    for (const character of url) {
        if (character === "(") open += 1;
        if (character === ")") open -= 1;
        if (open < 0) break;
    }

    return open === 0 ? url : url.replaceAll("(", "%28").replaceAll(")", "%29");
}
