/**
 * Shared `.env` parse and write helpers for {@link parseDotenv},
 * {@link formatDotenv} and {@link updateDotenv}.
 */

const keyExpression = /^[\w.-]+$/u;

const emptyQuoteSet: ReadonlySet<string> = new Set();

/** Deepest nested `${...}` expansion that is still expanded. */
const maximumExpansionDepth = 256;

/** Longest expanded value that is kept; a longer expansion stays as written. */
const maximumExpandedLength = 1_000_000;

/** Whether dotenv can read `key` back. */
export function isDotenvKey(key: string): boolean {
    return keyExpression.test(key);
}

/**
 * Whether `formatDotenv` can write `value` so a parse gives the same text.
 * A carriage return is written as `\r` only inside double quotes, which
 * cannot hold `"`. A value that holds `"`, `'` and a backtick cannot be
 * quoted, because dotenv keeps the backslash of an escaped quote. A
 * double-quoted value expands `\n` and `\r`, so a value that holds a
 * backslash followed by `n` or `r` is not written in double quotes; if a
 * carriage return forces double quotes, or `'` and a backtick are both
 * taken, the value cannot be written.
 */
export function canFormatDotenvValue(value: string): boolean {
    if (value.includes("\r") && value.includes('"')) return false;
    if (holdsEscapedLineBreak(value)) {
        if (value.includes("\r")) return false;
        if (
            needsDotenvQuotes(value) &&
            value.includes("'") &&
            value.includes("`")
        ) {
            return false;
        }
    }
    if (!needsDotenvQuotes(value)) return true;

    return !(value.includes('"') && value.includes("'") && value.includes("`"));
}

/** Whether `value` holds a backslash followed by `n` or `r`. */
function holdsEscapedLineBreak(value: string): boolean {
    return value.includes("\\n") || value.includes("\\r");
}

/** One `KEY=value` assignment and its place in the text. */
export type DotenvEntryType = {
    /** The key. */
    key: string;
    /** The value as `dotenv.parse` reads it. */
    value: string;
    /** Where the key starts. */
    keyStart: number;
    /** Where the written value ends, before trailing space and a comment. */
    valueEnd: number;
    /** Where the line after the assignment starts. */
    next: number;
};

/**
 * Reads `.env` text the way `dotenv.parse` does, into a null-prototype
 * record.
 */
export function readDotenv(text: string): Record<string, string> {
    const values: Record<string, string> = Object.create(null) as Record<
        string,
        string
    >;
    for (const entry of listDotenvEntries(normalizeDotenv(text))) {
        values[entry.key] = entry.value;
    }

    return values;
}

/** The text without a BOM and with `\n` as its only line break. */
export function normalizeDotenv(text: string): string {
    return text
        .replace(/^\uFEFF/u, "")
        .replaceAll("\r\n", "\n")
        .replaceAll("\r", "\n");
}

/** The assignments of text that `normalizeDotenv` returned, in file order. */
export function listDotenvEntries(source: string): DotenvEntryType[] {
    const entries: DotenvEntryType[] = [];
    let index = 0;
    while (index < source.length) {
        index = skipSpace(source, index);
        if (index >= source.length) break;
        const statementStart = index;
        if (source.charAt(index) === "#") {
            index = skipLine(source, index);
            continue;
        }
        if (source.startsWith("export", index)) {
            const after = index + 6;
            if (after < source.length && isSpace(source.charAt(after))) {
                index = skipSpace(source, after);
            }
        }
        const keyStart = index;
        while (index < source.length && isKeyCharacter(source.charAt(index))) {
            index += 1;
        }
        if (index === keyStart) {
            // From where the line began, so an `export` alone on it does not
            // take the next line with it.
            index = skipLine(source, statementStart);
            continue;
        }
        const key = source.slice(keyStart, index);
        const afterKey = index;
        index = skipDotenvWhitespace(source, afterKey);
        const separator = source.charAt(index);
        if (separator === "=") {
            index += 1;
        } else if (
            source.charAt(afterKey) === ":" &&
            afterKey + 1 < source.length &&
            isDotenvWhitespace(source.charAt(afterKey + 1))
        ) {
            index = afterKey + 2;
        } else {
            index = skipLine(source, statementStart);
            continue;
        }

        const parsed = readValue(source, index);
        entries.push({ key, keyStart, ...parsed });
        index = parsed.next;
    }

    return entries;
}

/** Reads one value starting at `index`. */
function readValue(
    source: string,
    start: number,
): { value: string; valueEnd: number; next: number } {
    const read =
        readQuotedAlternative(source, start) ?? readUnquotedRaw(source, start);

    return {
        value: finishDotenvValue(read.raw),
        valueEnd: start + read.raw.trimEnd().length,
        next: read.next,
    };
}

/**
 * Matches dotenv's quoted alternative in linear time: optional spaces, a
 * quoted body, then a tail that can end the line. The closer is the
 * furthest quote whose tail can end the line, which is the same choice
 * dotenv's greedy `\\quote` alternative makes after backtracking.
 */
function readQuotedAlternative(
    source: string,
    start: number,
): { raw: string; next: number } | undefined {
    const index = skipDotenvWhitespace(source, start);
    const quote = source.charAt(index);
    if (quote !== "'" && quote !== '"' && quote !== "`") return undefined;

    const closer = findQuotedCloser(source, index, quote);
    if (closer < 0) return undefined;

    let next = skipInlineSpace(source, closer + 1);
    if (source.charAt(next) === "#") next = skipLine(source, next);
    else if (source.charAt(next) === "\n") next += 1;

    return { raw: source.slice(start, closer + 1), next };
}

/** Finds the furthest quoted-value closer whose tail can end the line. */
function findQuotedCloser(
    source: string,
    start: number,
    quote: string,
): number {
    const candidates: number[] = [];
    for (let index = start + 1; index < source.length; index += 1) {
        if (source.charAt(index) !== quote) continue;
        candidates.push(index);
        if (source.charAt(index - 1) !== "\\") break;
    }

    for (let offset = candidates.length - 1; offset >= 0; offset -= 1) {
        const candidate = candidates[offset] as number;
        if (isQuotedValueTail(source, candidate + 1)) return candidate;
    }

    return -1;
}

/** Matches dotenv's unquoted fallback `[^#\\r\\n]+`, which may be empty. */
function readUnquotedRaw(
    source: string,
    start: number,
): { raw: string; next: number } {
    let end = start;
    while (end < source.length) {
        const character = source.charAt(end);
        if (character === "#" || character === "\n" || character === "\r") {
            break;
        }
        end += 1;
    }

    let next = end;
    if (next < source.length && source.charAt(next) !== "\n") {
        next = skipLine(source, next);
    } else if (source.charAt(next) === "\n") {
        next += 1;
    }

    return { raw: source.slice(start, end), next };
}

/**
 * Trims, strips matching outer quotes, and expands `\\n` and `\\r` only
 * when the trimmed value started with `"`.
 */
function finishDotenvValue(raw: string): string {
    let value = raw.trim();
    const startedWithDoubleQuote = value.startsWith('"');
    value = stripMatchingOuterQuotes(value);
    if (startedWithDoubleQuote) {
        value = value.replaceAll("\\n", "\n").replaceAll("\\r", "\r");
    }

    return value;
}

/** Strips one matching pair of outer `'`, `"` or backtick quotes. */
function stripMatchingOuterQuotes(value: string): string {
    if (value.length < 2) return value;
    const quote = value.charAt(0);
    if (quote !== "'" && quote !== '"' && quote !== "`") return value;
    if (value.charAt(value.length - 1) !== quote) return value;

    return value.slice(1, -1);
}

/** Whether the rest of the line can follow a closing quote. */
function isQuotedValueTail(source: string, start: number): boolean {
    const index = skipInlineSpace(source, start);
    if (index >= source.length) return true;
    const character = source.charAt(index);
    return character === "\n" || character === "#";
}

/** Skips JavaScript `\s` whitespace, including a line break. */
function skipDotenvWhitespace(text: string, index: number): number {
    while (index < text.length && isDotenvWhitespace(text.charAt(index))) {
        index += 1;
    }
    return index;
}

/** Whether `character` is JavaScript `\s` whitespace. */
function isDotenvWhitespace(character: string): boolean {
    return /\s/u.test(character);
}

/** Expands `${NAME}` and `$NAME` the way dotenv-expand does. */
export function expandDotenv(
    values: Record<string, string>,
    variables: Readonly<Record<string, string>> | undefined,
): Record<string, string> {
    const expanded: Record<string, string> = Object.create(null) as Record<
        string,
        string
    >;
    for (const key of Object.keys(values)) {
        const written = values[key] ?? "";
        const next = expandValue(written, expanded, variables, new Set([key]));
        expanded[key] =
            next === undefined || next.length > maximumExpandedLength
                ? written
                : next;
    }

    return expanded;
}

/** Expands one value. */
function expandValue(
    text: string,
    earlier: Readonly<Record<string, string>>,
    variables: Readonly<Record<string, string>> | undefined,
    seen: Set<string>,
    depth = 0,
): string | undefined {
    if (depth > maximumExpansionDepth) {
        return text.length > maximumExpandedLength ? undefined : text;
    }

    let result = "";
    let index = 0;
    while (index < text.length) {
        if (text.charAt(index) === "\\" && text.charAt(index + 1) === "$") {
            if (result.length + 1 > maximumExpandedLength) return undefined;
            result += "$";
            index += 2;
            continue;
        }
        if (text.charAt(index) !== "$") {
            if (result.length + 1 > maximumExpandedLength) return undefined;
            result += text.charAt(index);
            index += 1;
            continue;
        }
        const parsed = readExpansion(text, index);
        if (parsed === undefined) {
            if (result.length + 1 > maximumExpandedLength) return undefined;
            result += "$";
            index += 1;
            continue;
        }
        const resolved = resolveName(parsed, earlier, variables, seen, depth);
        if (resolved === undefined) return undefined;
        if (result.length + resolved.length > maximumExpandedLength) {
            return undefined;
        }
        result += resolved;
        index = parsed.next;
    }

    return result;
}

/** Reads `$NAME` or `${...}` at `index`. */
function readExpansion(
    text: string,
    start: number,
):
    | {
          name: string;
          operator: "" | ":-" | "-" | ":+" | "+";
          fallback: string;
          next: number;
      }
    | undefined {
    if (text.charAt(start + 1) === "{") {
        const end = findClosingBrace(text, start + 2);
        if (end < 0) return undefined;
        const body = text.slice(start + 2, end);
        const parts = readBodyParts(body);

        return { ...parts, next: end + 1 };
    }

    let index = start + 1;
    if (index >= text.length || !isNameStart(text.charAt(index))) {
        return undefined;
    }
    index += 1;
    while (index < text.length && isNamePart(text.charAt(index))) index += 1;

    return {
        name: text.slice(start + 1, index),
        operator: "",
        fallback: "",
        next: index,
    };
}

/** Name, operator and fallback of a `${...}` body, operators at top level. */
function readBodyParts(body: string): {
    name: string;
    operator: "" | ":-" | "-" | ":+" | "+";
    fallback: string;
} {
    let index = 0;
    while (index < body.length) {
        if (body.charAt(index) === "$" && body.charAt(index + 1) === "{") {
            const end = findClosingBrace(body, index + 2);
            if (end < 0) {
                index += 1;
                continue;
            }
            index = end + 1;
            continue;
        }
        if (body.startsWith(":-", index)) {
            return {
                name: body.slice(0, index),
                operator: ":-",
                fallback: body.slice(index + 2),
            };
        }
        if (body.startsWith(":+", index)) {
            return {
                name: body.slice(0, index),
                operator: ":+",
                fallback: body.slice(index + 2),
            };
        }
        if (body.charAt(index) === "-") {
            return {
                name: body.slice(0, index),
                operator: "-",
                fallback: body.slice(index + 1),
            };
        }
        if (body.charAt(index) === "+") {
            return {
                name: body.slice(0, index),
                operator: "+",
                fallback: body.slice(index + 1),
            };
        }
        index += 1;
    }

    return { name: body, operator: "", fallback: "" };
}

/** Looks up a name in earlier keys, then `variables`. */
function resolveName(
    parsed: {
        name: string;
        operator: "" | ":-" | "-" | ":+" | "+";
        fallback: string;
    },
    earlier: Readonly<Record<string, string>>,
    variables: Readonly<Record<string, string>> | undefined,
    seen: Set<string>,
    depth: number,
): string | undefined {
    if (seen.has(parsed.name)) {
        if (parsed.operator === ":-" || parsed.operator === "-") {
            return expandValue(
                parsed.fallback,
                earlier,
                variables,
                seen,
                depth + 1,
            );
        }
        return "";
    }

    const raw = earlier[parsed.name] ?? variables?.[parsed.name] ?? undefined;
    const present = raw !== undefined;
    const value = raw ?? "";
    if (parsed.operator === ":+") {
        return present && value !== ""
            ? expandValue(parsed.fallback, earlier, variables, seen, depth + 1)
            : "";
    }
    if (parsed.operator === "+") {
        return present
            ? expandValue(parsed.fallback, earlier, variables, seen, depth + 1)
            : "";
    }
    if (parsed.operator === ":-") {
        return present && value !== ""
            ? value
            : expandValue(parsed.fallback, earlier, variables, seen, depth + 1);
    }
    if (parsed.operator === "-") {
        return present
            ? value
            : expandValue(parsed.fallback, earlier, variables, seen, depth + 1);
    }

    return value;
}

/** Index of the `}` that closes a `${` body, matching nested braces. */
function findClosingBrace(text: string, start: number): number {
    let depth = 1;
    for (let index = start; index < text.length; index += 1) {
        const character = text.charAt(index);
        if (character === "{") depth += 1;
        else if (character === "}") {
            depth -= 1;
            if (depth === 0) return index;
        }
    }

    return -1;
}

/** Writes one `.env` assignment that {@link readDotenv} can read back. */
export function formatDotenvLine(
    key: string,
    value: string,
    avoidedQuotes: ReadonlySet<string> = emptyQuoteSet,
): string {
    if (!needsDotenvQuotes(value)) return `${key}=${value}`;
    const quote = chooseDotenvQuote(value, avoidedQuotes);
    if (quote === '"') return `${key}="${escapeDouble(value)}"`;

    return `${key}=${quote}${value}${quote}`;
}

/** Picks a quote that can hold `value`, preferring one not used as a closer after `\`. */
export function chooseDotenvQuote(
    value: string,
    avoidedQuotes: ReadonlySet<string>,
): string {
    const allowed: string[] = [];
    if (value.includes("\r") && !value.includes('"')) {
        allowed.push('"');
    } else {
        if (!value.includes("'")) allowed.push("'");
        if (!value.includes('"') && !holdsEscapedLineBreak(value)) {
            allowed.push('"');
        }
        if (!value.includes("`")) allowed.push("`");
        if (allowed.length === 0) allowed.push('"');
    }

    for (const quote of allowed) {
        if (!avoidedQuotes.has(quote)) return quote;
    }

    return allowed[0] as string;
}

/** Whether `value` must be quoted to survive a parse. */
export function needsDotenvQuotes(value: string): boolean {
    if (value.length === 0) return false;
    if (value !== value.trim()) return true;
    if (value.includes("#") || value.includes("\n") || value.includes("\r")) {
        return true;
    }
    if (
        value.startsWith("'") ||
        value.startsWith('"') ||
        value.startsWith("`")
    ) {
        return true;
    }

    return false;
}

/** Escapes `\n` and `\r` for a double-quoted dotenv value. */
function escapeDouble(value: string): string {
    return value.replaceAll("\r", "\\r").replaceAll("\n", "\\n");
}

/** Skips spaces and tabs. */
function skipInlineSpace(text: string, index: number): number {
    while (
        index < text.length &&
        (text.charAt(index) === " " || text.charAt(index) === "\t")
    ) {
        index += 1;
    }

    return index;
}

/** Skips spaces, including line breaks. */
function skipSpace(text: string, index: number): number {
    while (index < text.length && isSpace(text.charAt(index))) index += 1;
    return index;
}

/** Skips to the next line. */
function skipLine(text: string, index: number): number {
    const next = text.indexOf("\n", index);
    return next < 0 ? text.length : next + 1;
}

/** Whether `character` is whitespace dotenv skips. */
function isSpace(character: string): boolean {
    return /\s/u.test(character);
}

/** Whether `character` may appear in a dotenv key. */
function isKeyCharacter(character: string): boolean {
    return /[\w.-]/u.test(character);
}

/** Whether `character` may start `$NAME`. */
function isNameStart(character: string): boolean {
    return /[A-Za-z_]/u.test(character);
}

/** Whether `character` may continue `$NAME`. */
function isNamePart(character: string): boolean {
    return /[A-Za-z0-9_]/u.test(character);
}
