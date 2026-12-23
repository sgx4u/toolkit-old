/** A link definition, with its address and title as written. */
export type MarkdownDefinitionType = {
    label: string;
    url: string;
    /** Whether the address is written between `<` and `>`. */
    isAngled: boolean;
    title: string | undefined;
    /** Where the address starts, as a line and a column of the lines read. */
    start: { line: number; column: number };
    /** Where the address ends. */
    end: { line: number; column: number };
    /** The line after the definition. */
    next: number;
};

/** What the reads of one paragraph's definitions learn about its text. */
export type DefinitionScanStateType = {
    noClosingLabel: boolean;
    noClosingAngle: boolean;
    unclosedTitles: Set<string>;
};

type DefinitionCursorType = {
    lines: readonly string[];
    line: number;
    column: number;
};

/** A Markdown thematic break such as `---` or `* * *`. */
export const ruleExpression: RegExp =
    /^\s{0,3}(?:(?:\*\s*){3,}|(?:-\s*){3,}|(?:_\s*){3,})$/;

/**
 * Writes each tab before or between the block markers of a line as the spaces
 * up to the next multiple of four. A tab in the text stays.
 */
export function expandMarkdownTabs(line: string): string {
    if (!line.includes("\t")) return line;
    const markers = /^[\s>*+\-\d.)#=]*/.exec(line)![0];
    let result = "";
    for (const part of markers.split(/(\t)/)) {
        result += part === "\t" ? " ".repeat(4 - (result.length % 4)) : part;
    }

    return result + line.slice(markers.length);
}

/**
 * Index of the first line after YAML front matter, or `0` without it. It
 * starts with a `key:`, after blank lines or after comments. Both together are
 * read as a rule and a heading, which is how a slide deck starts.
 */
export function findYamlFrontMatterEnd(lines: readonly string[]): number {
    if (lines[0]?.trimEnd() !== "---") return 0;
    let first = 1;
    const skipped = lines[1]?.trim() === "" ? /^\s*$/ : /^\s*#/;
    while (first < lines.length && skipped.test(lines[first]!)) first += 1;
    if (!/^[^\s#:][^:]*:(?:\s|$)/.test(lines[first] ?? "")) return 0;
    const end = lines.findIndex(
        (line, index) => index > 0 && line.trimEnd() === "---",
    );

    return end + 1;
}

/**
 * Index of the first line after TOML front matter, or `0` without it. A
 * first line of `+++` and a later `+++` line are enough, since Markdown
 * gives `+++` no meaning of its own.
 */
export function findTomlFrontMatterEnd(lines: readonly string[]): number {
    if (lines[0]?.trimEnd() !== "+++") return 0;
    const end = lines.findIndex(
        (line, index) => index > 0 && line.trimEnd() === "+++",
    );

    return end + 1;
}

/**
 * A state for reading the definitions of one paragraph.
 *
 * @example
 * createDefinitionScanState().noClosingLabel // false
 */
export function createDefinitionScanState(): DefinitionScanStateType {
    return {
        noClosingLabel: false,
        noClosingAngle: false,
        unclosedTitles: new Set<string>(),
    };
}

/**
 * The link definition that starts at line `start` of a paragraph, or
 * `undefined`. The lines have no indent of their own. The address and the
 * title are given as written, without their `<>` or quotes. A label that
 * starts with `^` is a footnote of GitHub and not a definition.
 *
 * @example
 * readDefinition(["[a]: /b"], 0, createDefinitionScanState())?.url // "/b"
 */
export function readDefinition(
    lines: readonly string[],
    start: number,
    state: DefinitionScanStateType,
): MarkdownDefinitionType | undefined {
    const cursor: DefinitionCursorType = {
        lines,
        line: start,
        column: 0,
    };
    const label = readDefinitionLabel(cursor, state);
    if (label === undefined || label.startsWith("^")) return undefined;
    if (definitionChar(cursor) !== ":") return undefined;
    advanceDefinition(cursor);
    skipDefinitionSpace(cursor);
    const urlStart = { line: cursor.line, column: cursor.column };
    const isAngled = definitionChar(cursor) === "<";
    const destination = readDefinitionDestination(cursor, state);
    if (destination === undefined) return undefined;
    const urlEnd = { line: cursor.line, column: cursor.column };
    const beforeTitle = copyDefinitionCursor(cursor);
    skipDefinitionSpace(cursor);
    let title: string | undefined;
    if (!sameDefinitionCursor(cursor, beforeTitle)) {
        title = readDefinitionTitle(cursor, state);
    }
    if (title === undefined) restoreDefinitionCursor(cursor, beforeTitle);
    if (!atDefinitionLineEnd(cursor)) {
        if (title === undefined) return undefined;
        title = undefined;
        restoreDefinitionCursor(cursor, beforeTitle);
        if (!atDefinitionLineEnd(cursor)) return undefined;
    }

    return {
        label,
        url: destination,
        isAngled,
        title,
        start: urlStart,
        end: urlEnd,
        next: nextDefinitionLine(cursor),
    };
}

/** Spaces or tabs, and at most one line ending, as a definition allows. */
function skipDefinitionSpace(cursor: DefinitionCursorType): void {
    skipDefinitionSpacesAndTabs(cursor);
    if (definitionChar(cursor) !== "\n") return;
    advanceDefinition(cursor);
    skipDefinitionSpacesAndTabs(cursor);
}

/** The label of a definition, or `undefined`. */
function readDefinitionLabel(
    cursor: DefinitionCursorType,
    state: DefinitionScanStateType,
): string | undefined {
    if (state.noClosingLabel) return undefined;
    if (definitionChar(cursor) !== "[") return undefined;
    advanceDefinition(cursor);
    let label = "";
    let lineBlank = false;
    while (definitionChar(cursor) !== "") {
        const character = definitionChar(cursor);
        if (character === "\n") {
            // A blank line ends the paragraph, so the label cannot cross it.
            if (lineBlank) return undefined;
            lineBlank = true;
        } else if (character !== " " && character !== "\t") {
            lineBlank = false;
        }
        if (character === "\\" && isAsciiPunctuation(peekDefinition(cursor))) {
            if (label.length + 2 > 999) return undefined;
            label += character + peekDefinition(cursor);
            advanceDefinition(cursor);
            advanceDefinition(cursor);
            continue;
        }
        if (character === "]") {
            advanceDefinition(cursor);
            if (label.trim() === "") return undefined;

            return label;
        }
        if (character === "[") return undefined;
        if (label.length + 1 > 999) return undefined;
        label += character;
        advanceDefinition(cursor);
    }

    state.noClosingLabel = true;

    return undefined;
}

/** A definition destination at the cursor, or `undefined`. */
function readDefinitionDestination(
    cursor: DefinitionCursorType,
    state: DefinitionScanStateType,
): string | undefined {
    if (definitionChar(cursor) === "<") {
        if (state.noClosingAngle) return undefined;
        advanceDefinition(cursor);
        let url = "";
        while (
            definitionChar(cursor) !== "" &&
            definitionChar(cursor) !== ">"
        ) {
            const character = definitionChar(cursor);
            if (character === "\n" || character === "<") return undefined;
            if (
                character === "\\" &&
                isAsciiPunctuation(peekDefinition(cursor))
            ) {
                url += character + peekDefinition(cursor);
                advanceDefinition(cursor);
                advanceDefinition(cursor);
                continue;
            }
            url += character;
            advanceDefinition(cursor);
        }
        if (definitionChar(cursor) !== ">") {
            if (definitionChar(cursor) === "") state.noClosingAngle = true;

            return undefined;
        }
        advanceDefinition(cursor);

        return url;
    }

    let depth = 0;
    let url = "";
    const start = copyDefinitionCursor(cursor);
    while (definitionChar(cursor) !== "") {
        const character = definitionChar(cursor);
        if (character === "\\" && isAsciiPunctuation(peekDefinition(cursor))) {
            url += character + peekDefinition(cursor);
            advanceDefinition(cursor);
            advanceDefinition(cursor);
            continue;
        }
        if (character === "(") depth += 1;
        if (character === ")") {
            if (depth === 0) break;
            depth -= 1;
        }
        if (
            character === " " ||
            character === "\t" ||
            character === "\n" ||
            character.charCodeAt(0) < 32 ||
            character.charCodeAt(0) === 127
        ) {
            break;
        }
        url += character;
        advanceDefinition(cursor);
    }
    if (url.length === 0 || depth !== 0) {
        restoreDefinitionCursor(cursor, start);

        return undefined;
    }

    return url;
}

/** A definition title at the cursor, or `undefined`. */
function readDefinitionTitle(
    cursor: DefinitionCursorType,
    state: DefinitionScanStateType,
): string | undefined {
    const opener = definitionChar(cursor);
    const closer = opener === "(" ? ")" : opener;
    if (opener !== '"' && opener !== "'" && opener !== "(") return undefined;
    if (state.unclosedTitles.has(opener)) return undefined;
    const start = copyDefinitionCursor(cursor);
    advanceDefinition(cursor);
    let title = "";
    while (definitionChar(cursor) !== "") {
        const character = definitionChar(cursor);
        if (character === "\\" && isAsciiPunctuation(peekDefinition(cursor))) {
            title += character + peekDefinition(cursor);
            advanceDefinition(cursor);
            advanceDefinition(cursor);
            continue;
        }
        if (character === closer) {
            advanceDefinition(cursor);

            return title;
        }
        if (character === "\n") {
            title += character;
            advanceDefinition(cursor);
            const afterBreak = copyDefinitionCursor(cursor);
            skipDefinitionSpacesAndTabs(cursor);
            if (
                definitionChar(cursor) === "\n" ||
                definitionChar(cursor) === ""
            ) {
                restoreDefinitionCursor(cursor, start);

                return undefined;
            }
            restoreDefinitionCursor(cursor, afterBreak);
            continue;
        }
        title += character;
        advanceDefinition(cursor);
    }

    state.unclosedTitles.add(opener);
    restoreDefinitionCursor(cursor, start);

    return undefined;
}

/** Whether the cursor sits at the end of its line, after spaces or tabs. */
function atDefinitionLineEnd(cursor: DefinitionCursorType): boolean {
    skipDefinitionSpacesAndTabs(cursor);

    return definitionChar(cursor) === "\n" || definitionChar(cursor) === "";
}

/** The line after the definition that ends at `cursor`. */
function nextDefinitionLine(cursor: DefinitionCursorType): number {
    skipDefinitionSpacesAndTabs(cursor);
    if (definitionChar(cursor) === "\n") return cursor.line + 1;

    return cursor.lines.length;
}

/** The character at `cursor`, a newline between lines, or `""` at the end. */
function definitionChar(cursor: DefinitionCursorType): string {
    const line = cursor.lines[cursor.line];
    if (line === undefined) return "";
    if (cursor.column < line.length) return line.charAt(cursor.column);
    if (cursor.line + 1 < cursor.lines.length) return "\n";

    return "";
}

/** The character after `cursor`, or `""`. */
function peekDefinition(cursor: DefinitionCursorType): string {
    const next = copyDefinitionCursor(cursor);
    advanceDefinition(next);

    return definitionChar(next);
}

/** Moves `cursor` one character, or onto the next line. */
function advanceDefinition(cursor: DefinitionCursorType): void {
    const line = cursor.lines[cursor.line];
    if (line === undefined) return;
    if (cursor.column < line.length) {
        cursor.column += 1;

        return;
    }
    if (cursor.line + 1 < cursor.lines.length) {
        cursor.line += 1;
        cursor.column = 0;
    }
}

/** Skips spaces and tabs on the current line. */
function skipDefinitionSpacesAndTabs(cursor: DefinitionCursorType): void {
    while (definitionChar(cursor) === " " || definitionChar(cursor) === "\t") {
        advanceDefinition(cursor);
    }
}

/** A copy of `cursor`. */
function copyDefinitionCursor(
    cursor: DefinitionCursorType,
): DefinitionCursorType {
    return { lines: cursor.lines, line: cursor.line, column: cursor.column };
}

/** Puts `cursor` back at `saved`. */
function restoreDefinitionCursor(
    cursor: DefinitionCursorType,
    saved: DefinitionCursorType,
): void {
    cursor.line = saved.line;
    cursor.column = saved.column;
}

/** Whether two cursors point at the same place. */
function sameDefinitionCursor(
    first: DefinitionCursorType,
    second: DefinitionCursorType,
): boolean {
    return first.line === second.line && first.column === second.column;
}

/**
 * Whether `character` is ASCII punctuation, which a backslash escapes.
 *
 * @example
 * isAsciiPunctuation("*") // true
 */
export function isAsciiPunctuation(character: string): boolean {
    return /^[!-/:-@[-`{-~]$/.test(character);
}
