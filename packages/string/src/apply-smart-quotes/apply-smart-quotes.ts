/**
 * Turns ASCII quotes, dashes and dots into typographic punctuation, as
 * SmartyPants does.
 *
 * `"x"` becomes `“x”`, `'x'` becomes `‘x’`, and an apostrophe inside or
 * after a word (`don't`, `the 90's`, `'90s`) becomes `’`. An apostrophe
 * after `...` or `…` and before a letter is a closing quote, as in
 * `Wait…’tis`. As in SmartyPants, a leading `"` or `'` is a closing quote
 * when the next character is punctuation that no word character follows,
 * so `""` becomes `””`, while `"-foo"` becomes `“-foo”`. `---` becomes `—`, `--` becomes `–`, and
 * `...` becomes `…`.
 * Already typographic text is unchanged, so the function is idempotent.
 * Backtick quotes are left as they are. SmartyPants turns `''` into a
 * closing double quote; this function curls the two apostrophes. HTML
 * tags are not skipped. {@link normalizePunctuation} of
 * the result turns quotes and the ellipsis back into ASCII, but an em
 * dash or en dash becomes `-`, so `---` does not come back. Nothing
 * throws and no input is mutated.
 *
 * @example
 * applySmartQuotes('"Hello," she said.') // "“Hello,” she said."
 * applySmartQuotes("don't -- wait...") // "don’t – wait…"
 * applySmartQuotes("“already”") // "“already”"
 * @see {@link normalizePunctuation} Turns typographic punctuation into ASCII.
 */
export function applySmartQuotes(text: string): string {
    return educateQuotes(educateEllipses(educateDashes(text)));
}

/** Replaces `---` with an em dash and `--` with an en dash. */
function educateDashes(text: string): string {
    let result = "";
    let index = 0;
    while (index < text.length) {
        if (text.startsWith("---", index)) {
            result += "—";
            index += 3;
            continue;
        }
        if (text.startsWith("--", index)) {
            result += "–";
            index += 2;
            continue;
        }
        result += text.charAt(index);
        index += 1;
    }

    return result;
}

/** Replaces `...` with an ellipsis. */
function educateEllipses(text: string): string {
    let result = "";
    let index = 0;
    while (index < text.length) {
        if (text.startsWith("...", index)) {
            result += "…";
            index += 3;
            continue;
        }
        result += text.charAt(index);
        index += 1;
    }

    return result;
}

/**
 * Curls straight quotes as SmartyPants does, including a leading quote
 * before punctuation.
 */
function educateQuotes(text: string): string {
    let result = text;
    result = result.replace(
        /^'(?=[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]\B)/,
        "’",
    );
    result = result.replace(
        /^"(?=[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]\B)/,
        "”",
    );
    result = result.replace(/"'(?=\w)/g, "“‘");
    result = result.replace(/'"(?=\w)/g, "‘“");
    result = result.replace(/'(?=\d\d)/g, "’");
    result = result.replace(/(\s|--|—|–)'(?=\w)/g, "$1‘");
    result = result.replace(/([^\s[{(-])'/g, "$1’");
    result = result.replace(/([\s[{(-]?)'(?=\s|s\b)/g, "$1’");
    result = result.replace(/'/g, "‘");
    result = result.replace(/(\s|--|—|–)"(?=\w)/g, "$1“");
    result = result.replace(/([^\s[{(-])"/g, "$1”");
    result = result.replace(/([\s[{(-]?)"(?=\s)/g, "$1”");
    result = result.replace(/"/g, "“");

    return result;
}
