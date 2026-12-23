import type {
    ConventionalCommitFooterType,
    ConventionalCommitType,
} from "./parse-conventional-commit.type.js";

/**
 * Reads a Conventional Commits 1.0.0 message.
 *
 * The header is `type(scope)!: description`. `scope` is `undefined` when
 * absent. The body starts only after one blank line. Text that follows
 * the header on the next line, without a blank line, is not the body and
 * is left out; `conventional-commits-parser` reads that text as the body.
 * Footers may follow the header directly. After a body, footers start after
 * a blank line: a `BREAKING CHANGE:` line with no blank line before it stays
 * in the body and does not make `breaking` `true`, where
 * `conventional-commits-parser` reports a breaking change. Footers are `Token: value`,
 * `Token #value`, `BREAKING CHANGE: ...` and `BREAKING-CHANGE`. A footer
 * value may span lines, blank lines included, until the next footer, as
 * the specification says parsing ends only at the next footer token: the
 * first paragraph that starts with a footer begins the footers, and a
 * later paragraph is part of the last footer's value. `breaking` is `true` for
 * `!` or a breaking footer. A message whose header does not match returns
 * `undefined`. Unlike the default `conventional-commits-parser` header
 * pattern, `!` is read, as the specification requires. Empty text returns
 * `undefined`. Nothing throws and no input is mutated.
 *
 * @returns The parsed commit, or `undefined` when the header does not match.
 * @example
 * parseConventionalCommit("feat(parser): add logfmt")
 * // { type: "feat", scope: "parser", breaking: false, description: "add logfmt", body: undefined, footers: [] }
 * parseConventionalCommit("fix!: drop the old API")?.breaking // true
 * parseConventionalCommit("not a commit") // undefined
 */
export function parseConventionalCommit(
    message: string,
): ConventionalCommitType | undefined {
    const lines = splitCommitLines(message);
    if (lines.length === 0) return undefined;
    const header = readHeader(lines[0] as string);
    if (header === undefined) return undefined;

    let index = 1;
    if (index < lines.length && (lines[index] as string).trim() === "") {
        index += 1;
    } else if (index < lines.length && !isFooterBlock(lines.slice(index), 0)) {
        while (
            index < lines.length &&
            (lines[index] as string).trim() !== "" &&
            !isFooterLine(lines[index] as string)
        ) {
            index += 1;
        }
        if (index < lines.length && (lines[index] as string).trim() === "") {
            index += 1;
        }
    }

    const rest = lines.slice(index);
    const footerStart = findFooterStart(rest);
    const bodyLines = rest.slice(0, footerStart);
    const footerLines = rest.slice(footerStart);
    const bodyText = trimEmptyEnds(bodyLines).join("\n");
    const footers = readFooters(footerLines);
    const breaking =
        header.breaking ||
        footers.some(
            (footer) =>
                footer.token === "BREAKING CHANGE" ||
                footer.token === "BREAKING-CHANGE",
        );

    return {
        type: header.type,
        scope: header.scope,
        breaking,
        description: header.description,
        body: bodyText.length === 0 ? undefined : bodyText,
        footers,
    };
}

/** The header fields, or `undefined` when the first line does not match. */
function readHeader(line: string):
    | {
          type: string;
          scope: string | undefined;
          breaking: boolean;
          description: string;
      }
    | undefined {
    let index = 0;
    const typeStart = index;
    while (index < line.length && isTypeCharacter(line.charAt(index))) {
        index += 1;
    }
    if (index === typeStart) return undefined;
    const type = line.slice(typeStart, index);

    let scope: string | undefined;
    if (line.charAt(index) === "(") {
        const close = line.indexOf(")", index + 1);
        if (close === -1) return undefined;
        scope = line.slice(index + 1, close);
        if (scope.length === 0) return undefined;
        index = close + 1;
    }

    let breaking = false;
    if (line.charAt(index) === "!") {
        breaking = true;
        index += 1;
    }
    if (line.charAt(index) !== ":" || line.charAt(index + 1) !== " ") {
        return undefined;
    }
    const description = line.slice(index + 2);
    if (description.length === 0) return undefined;

    return { type, scope, breaking, description };
}

/** Whether `character` may appear in a commit type. */
function isTypeCharacter(character: string): boolean {
    return (
        (character >= "A" && character <= "Z") ||
        (character >= "a" && character <= "z") ||
        (character >= "0" && character <= "9") ||
        character === "-"
    );
}

/** Index of the first footer line, or `lines.length` when there is none. */
function findFooterStart(lines: readonly string[]): number {
    if (lines.length === 0) return 0;
    if (isFooterBlock(lines, 0)) return 0;

    let index = 0;
    while (index < lines.length) {
        if ((lines[index] as string).trim() !== "") {
            index += 1;
            continue;
        }
        while (index < lines.length && (lines[index] as string).trim() === "") {
            index += 1;
        }
        if (index < lines.length && isFooterBlock(lines, index)) return index;
    }

    return lines.length;
}

/**
 * Whether `lines` from `start` is a footer block: it starts with a footer,
 * and every later line belongs to a footer value until the next footer.
 */
function isFooterBlock(lines: readonly string[], start: number): boolean {
    return start < lines.length && isFooterLine(lines[start] as string);
}

/** Whether `line` starts a footer. */
function isFooterLine(line: string): boolean {
    if (startsWithBreaking(line)) return true;
    const token = readFooterToken(line);
    if (token === undefined) return false;
    const after = line.slice(token.length);
    return after.startsWith(": ") || after.startsWith(" #");
}

/** Whether `line` starts a breaking footer. */
function startsWithBreaking(line: string): boolean {
    return (
        line.startsWith("BREAKING CHANGE: ") ||
        line.startsWith("BREAKING-CHANGE: ") ||
        line.startsWith("BREAKING CHANGE #") ||
        line.startsWith("BREAKING-CHANGE #")
    );
}

/** The footer token at the start of `line`, or `undefined`. */
function readFooterToken(line: string): string | undefined {
    if (line.startsWith("BREAKING CHANGE")) return "BREAKING CHANGE";
    if (line.startsWith("BREAKING-CHANGE")) return "BREAKING-CHANGE";
    let index = 0;
    while (index < line.length && isFooterTokenCharacter(line.charAt(index))) {
        index += 1;
    }
    if (index === 0) return undefined;

    return line.slice(0, index);
}

/** Whether `character` may appear in a footer token. */
function isFooterTokenCharacter(character: string): boolean {
    return (
        (character >= "A" && character <= "Z") ||
        (character >= "a" && character <= "z") ||
        (character >= "0" && character <= "9") ||
        character === "-"
    );
}

/** Footers parsed from `lines`. */
function readFooters(lines: readonly string[]): ConventionalCommitFooterType[] {
    const footers: ConventionalCommitFooterType[] = [];
    let current: ConventionalCommitFooterType | undefined;
    for (const line of lines) {
        if (isFooterLine(line)) {
            if (current !== undefined) footers.push(current);
            current = readFooter(line);
            continue;
        }
        if (current !== undefined) {
            current = {
                token: current.token,
                value: `${current.value}\n${line}`,
            };
        }
    }
    if (current !== undefined) footers.push(current);

    return footers.map((footer) => ({
        token: footer.token,
        value: trimTrailingNewlines(footer.value),
    }));
}

/** `text` without the line endings at its end. */
function trimTrailingNewlines(text: string): string {
    let end = text.length;
    while (end > 0 && text.charAt(end - 1) === "\n") end -= 1;

    return text.slice(0, end);
}

/** One footer from its first line. */
function readFooter(line: string): ConventionalCommitFooterType {
    const token = readFooterToken(line) as string;
    if (line.startsWith(`${token}: `)) {
        return { token, value: line.slice(token.length + 2) };
    }

    return { token, value: line.slice(token.length + 1) };
}

/** Lines of `message`, without a trailing empty line from a final break. */
function splitCommitLines(message: string): string[] {
    if (message.length === 0) return [];
    const lines = message.split(/\r\n|\n|\r/u);
    if (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();

    return lines;
}

/** Drops leading and trailing empty lines. */
function trimEmptyEnds(lines: readonly string[]): string[] {
    let start = 0;
    let end = lines.length;
    while (start < end && (lines[start] as string).trim() === "") start += 1;
    while (end > start && (lines[end - 1] as string).trim() === "") end -= 1;

    return lines.slice(start, end);
}
