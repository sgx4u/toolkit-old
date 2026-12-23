import { readAnsiQuoted } from "../utils/read-ansi-quoted.util.js";

/**
 * Splits a command line as a POSIX shell does, without expansion.
 *
 * A space, a tab or a line feed separates arguments; a carriage return is
 * an ordinary character, as in a POSIX shell. Single quotes keep every
 * character literally. `$'...'` reads the escapes bash defines, such as
 * `\n`, `\'` and `\u00e9`, as bash, zsh and POSIX.1-2024 do; some older
 * shells, such as `dash`, do not. Double quotes keep every character except that a
 * backslash escapes `$`, a backtick, `"` and `\`. A backslash outside
 * quotes escapes the next character. A backslash before a line feed,
 * outside single quotes, is removed with it, so the line continues. An
 * unquoted `#` at the start of an argument starts a comment that runs to
 * the end of the line. Adjacent parts join, so `a"b"'c'` is `abc`. There is no expansion, globbing or operator: `|`, `;`, `&` and
 * `$x` are plain characters. An unclosed quote, a trailing lone backslash
 * or a `$'...'` whose bytes are not UTF-8 gives `undefined`. Empty or blank text gives `[]`. Nothing
 * throws and no input is mutated.
 *
 * @example
 * splitShellArguments("echo hello") // ["echo", "hello"]
 * splitShellArguments("a\"b\"'c'") // ["abc"]
 * splitShellArguments("$'it\\'s'") // ["it's"]
 * splitShellArguments("'unclosed") // undefined
 * splitShellArguments("   ") // []
 * @see {@link quoteShellArgument} Quotes one argument so this function reads it back.
 * @see {@link parseShellCommand} Reads the commands of a line and what joins them.
 */
export function splitShellArguments(text: string): string[] | undefined {
    const parts: string[] = [];
    let index = 0;
    while (index < text.length) {
        while (index < text.length && isShellWhitespace(text.charAt(index))) {
            index += 1;
        }
        if (index >= text.length) break;

        const read = readShellArgument(text, index);
        if (read === undefined) return undefined;
        if (read.started) parts.push(read.value);
        index = read.next;
    }

    return parts;
}

/** Whether `character` separates arguments outside quotes. */
function isShellWhitespace(character: string): boolean {
    return character === " " || character === "\t" || character === "\n";
}

/**
 * One argument starting at `from`, or `undefined` when a quote is unclosed
 * or a backslash has nothing to escape. `started` is false when only line
 * continuations or a comment were read, so there is no argument.
 */
function readShellArgument(
    text: string,
    from: number,
): { value: string; next: number; started: boolean } | undefined {
    let value = "";
    let index = from;
    let started = false;
    while (index < text.length) {
        const character = text.charAt(index);
        if (isShellWhitespace(character)) break;
        if (character === "#" && !started) {
            const lineEnd = text.indexOf("\n", index);
            return {
                value,
                next: lineEnd === -1 ? text.length : lineEnd,
                started,
            };
        }
        if (character === "\\" && text.charAt(index + 1) === "\n") {
            index += 2;
            continue;
        }

        started = true;
        if (character === "'") {
            const quoted = readSingleQuoted(text, index + 1);
            if (quoted === undefined) return undefined;
            value += quoted.value;
            index = quoted.next;
            continue;
        }
        if (character === '"') {
            const quoted = readDoubleQuoted(text, index + 1);
            if (quoted === undefined) return undefined;
            value += quoted.value;
            index = quoted.next;
            continue;
        }
        if (character === "\\") {
            if (index + 1 >= text.length) return undefined;
            value += text.charAt(index + 1);
            index += 2;
            continue;
        }

        if (character === "$") {
            const dollar = readDollar(text, index);
            if (dollar === undefined) return undefined;
            value += dollar.value;
            index = dollar.next;
            continue;
        }

        value += character;
        index += 1;
    }

    return { value, next: index, started };
}

/**
 * What the `$` at `from` starts: a `$'...'` quote, the pair `$$`, or a
 * plain `$`.
 */
function readDollar(
    text: string,
    from: number,
): { value: string; next: number } | undefined {
    let next = from + 1;
    while (text.startsWith("\\\n", next)) next += 2;
    if (text.charAt(next) === "'") return readAnsiQuoted(text, next + 1);
    // The second `$` of `$$` does not open a quote.
    if (text.charAt(next) === "$") return { value: "$$", next: next + 1 };

    return { value: "$", next: from + 1 };
}

/** The body of a single-quoted run, including the closing quote index. */
function readSingleQuoted(
    text: string,
    from: number,
): { value: string; next: number } | undefined {
    const close = text.indexOf("'", from);
    if (close === -1) return undefined;

    return { value: text.slice(from, close), next: close + 1 };
}

/** The body of a double-quoted run, with POSIX backslash escapes. */
function readDoubleQuoted(
    text: string,
    from: number,
): { value: string; next: number } | undefined {
    let value = "";
    let index = from;
    while (index < text.length) {
        const character = text.charAt(index);
        if (character === '"') {
            return { value, next: index + 1 };
        }
        if (character === "\\") {
            if (index + 1 >= text.length) return undefined;
            const next = text.charAt(index + 1);
            if (next === "\n") {
                index += 2;
                continue;
            }
            if (next === "$" || next === "`" || next === '"' || next === "\\") {
                value += next;
                index += 2;
                continue;
            }

            value += character;
            index += 1;
            continue;
        }

        value += character;
        index += 1;
    }

    return undefined;
}
