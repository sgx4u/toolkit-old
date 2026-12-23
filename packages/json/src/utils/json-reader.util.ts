import { maximumDepth } from "../constants/depth.constant.js";

/**
 * A string being read. `quote` is a closing quote that may be part of the text,
 * and `isLoose` tells that one was. `bracket` is where the first `{` or `[`
 * inside the string is.
 */
type StringType = {
    closers: string;
    text: string;
    escape: string;
    quote: string;
    isLoose?: boolean;
    bracket?: number;
};

/** An object or array that is still open. */
export type FrameType = {
    value: unknown[] | Record<string, unknown>;
    expects: "key" | "colon" | "value" | "comma";
    key: string;
};

/** The state of one tolerant read, which may be fed text piece by piece. */
export type JsonReaderType = {
    frames: FrameType[];
    root: unknown;
    hasRoot: boolean;
    isDone: boolean;
    isFailed: boolean;
    /**
     * Set once the text has clearly started as JSON and is not a bracket of
     * prose: a key that anything but a plain word follows, such as a colon, an
     * array whose first item is an object or array or whose item a comma
     * follows, or a key that starts with `\\`.
     */
    isClearlyJson: boolean;
    /** Set when the reading failed on a `}` or `]` that closes nothing open. */
    hasStrayCloser?: boolean;
    string: StringType | undefined;
    word: string;
    comment: "" | "start" | "line" | "block" | "star";
    /** A bracket that a string with a loose quote may have swallowed. */
    lostBracket?: number;
};

/** The words a model writes for a value, and what each one means. */
const literals = new Map<string, boolean | null>([
    ["true", true],
    ["false", false],
    ["null", null],
    ["True", true],
    ["False", false],
    ["None", null],
    ["undefined", null],
    ["NaN", null],
    ["Infinity", null],
    ["-Infinity", null],
]);

/** The quote marks that may close a string, keyed by the mark that opens it. */
export const closingQuotes: ReadonlyMap<string, string> = new Map([
    ['"', '"'],
    ["'", "'"],
    ["“", '”"'],
    ["”", '”"'],
    ["‘", "’'"],
    ["’", "’'"],
]);

/** The characters that stand for themselves after a backslash. */
const escapedMarks = new Set(["\\", "/", "`", ...closingQuotes.keys()]);

const escapes: Record<string, string> = {
    b: "\b",
    f: "\f",
    n: "\n",
    r: "\r",
    t: "\t",
};

/** Returns a reader that has read nothing. */
export function createReader(): JsonReaderType {
    return {
        frames: [],
        root: undefined,
        hasRoot: false,
        isDone: false,
        isFailed: false,
        isClearlyJson: false,
        string: undefined,
        word: "",
        comment: "",
    };
}

/**
 * Reads `text` from `from` until the root value closes, the text stops being
 * readable, or the text ends, and returns the index it stopped at.
 */
export function readText(
    reader: JsonReaderType,
    text: string,
    from = 0,
): number {
    let index = from;
    while (index < text.length && !reader.isDone && !reader.isFailed) {
        const character = text.charAt(index);
        if (reader.string && (character === "{" || character === "[")) {
            reader.string.bracket ??= index;
        }

        if (readCharacter(reader, character)) index += 1;
    }

    return index;
}

/**
 * Ends the text: keeps a cut-off string, a literal, and a number that is the
 * whole text. A number at the very end of an open object or array is left out,
 * because it may have been cut.
 */
export function finishReader(reader: JsonReaderType): void {
    const frame = reader.frames.at(-1);
    // A word after a key, with no colon, is broken and not cut off.
    if (frame?.expects === "colon" && reader.word) reader.isFailed = true;

    const takesValue =
        frame === undefined ? !reader.hasRoot : frame.expects === "value";
    if (reader.isFailed || !takesValue) return;

    if (reader.string) {
        addValue(reader, reader.string.text);
        return;
    }

    const word = reader.word;
    if (word === "") return;

    const read = readWord(word);
    if (read === undefined) {
        reader.isFailed = !isCutOffWord(word);
        return;
    }

    if (frame && !literals.has(word)) return;

    addValue(reader, read.value);
    reader.isDone = frame === undefined;
}

/**
 * Returns the value read so far, or `undefined` when none has started. Open
 * objects and arrays are copied, so a later read never changes the result.
 */
export function takeSnapshot(
    reader: JsonReaderType,
): { value: unknown } | undefined {
    const top = reader.frames.at(-1);
    if (top === undefined) {
        return reader.hasRoot ? { value: reader.root } : undefined;
    }

    let copy = copyContainer(top.value);
    if (reader.string && top.expects === "value") {
        putValue(copy, top.key, reader.string.text);
    }

    for (let index = reader.frames.length - 2; index >= 0; index -= 1) {
        const frame = reader.frames[index]!;
        const parent = copyContainer(frame.value);
        if (Array.isArray(parent)) parent[parent.length - 1] = copy;
        else putValue(parent, frame.key, copy);
        copy = parent;
    }

    return { value: copy };
}

/** Reads one character, and returns `false` when it is left for the caller. */
function readCharacter(reader: JsonReaderType, character: string): boolean {
    if (reader.string?.quote) {
        return readAfterQuote(reader, character);
    }

    if (reader.string) {
        return readStringCharacter(reader, character);
    }

    if (reader.comment) {
        readCommentCharacter(reader, character);
    } else if (isWordCharacter(character) && reader.word) {
        reader.word += character;
    } else {
        if (reader.word) endWord(reader);
        if (reader.isDone || reader.isFailed) return false;

        readToken(reader, character);
    }

    // A closer too many is passed, so that a skip does not count it.
    return !reader.isFailed || reader.hasStrayCloser === true;
}

/** Reads one character inside a string, and reports whether it was used. */
function readStringCharacter(
    reader: JsonReaderType,
    character: string,
): boolean {
    const string = reader.string!;
    if (string.escape) return readEscape(string, character);

    if (character === "\\") {
        string.escape = character;
    } else if (!string.closers.includes(character)) {
        string.text += character;
    } else if (reader.frames.at(-1)?.expects === "value") {
        string.quote = character;
    } else {
        endString(reader);
    }

    return true;
}

/**
 * Decides whether the last quote closed the string, from what follows it. A
 * model often forgets to escape a quote inside a text, and sometimes joins two
 * texts with `+`.
 */
function readAfterQuote(reader: JsonReaderType, character: string): boolean {
    const string = reader.string!;
    // A `+` counts only between spaces, so `"+"` inside a text stays text.
    const isJoin = character === "+" && /^\S\s+$/.test(string.quote);
    if (/\s/.test(character) || isJoin) {
        string.quote += character;
        return true;
    }

    const joined = closingQuotes.get(character);
    if (joined && /^\S\s+\+\s+$/.test(string.quote)) {
        string.closers = joined;
        string.quote = "";
        return true;
    }

    const startsNext = closingQuotes.has(character) && string.quote.length > 1;
    const isEnd = startsNext || /[,:}\]/]/.test(character);
    // After a `+`, only a quote goes on; anything else leaves the text as it is.
    if (isEnd && !string.quote.includes("+")) {
        endString(reader);
    } else {
        string.text += string.quote;
        string.quote = "";
        string.isLoose = true;
    }

    return false;
}

/** Ends the string, which is a key or a value. */
function endString(reader: JsonReaderType): void {
    const { text, isLoose, bracket } = reader.string!;
    if (isLoose && bracket !== undefined) reader.lostBracket ??= bracket;
    reader.string = undefined;
    const frame = reader.frames.at(-1);
    if (frame?.expects === "key") {
        frame.key = text;
        frame.expects = "colon";
        return;
    }

    addValue(reader, text);
    reader.isDone = frame === undefined;
}

/**
 * Reads one character of an escape such as `\n` or `\u00e9`. An escape that JSON
 * does not have, such as `\d`, stays as written. A `\u` without four hex digits
 * stays too, and the first other character is left to be read as text, so a
 * quote there still closes the string.
 */
function readEscape(
    string: { text: string; escape: string },
    character: string,
): boolean {
    if (string.escape === "\\") {
        if (character === "u") {
            string.escape += character;
            return true;
        }

        const mark = escapedMarks.has(character) ? character : `\\${character}`;
        string.text += escapes[character] ?? mark;
        string.escape = "";
        return true;
    }

    if (!/[\da-f]/i.test(character)) {
        string.text += string.escape;
        string.escape = "";
        return false;
    }

    string.escape += character;
    if (string.escape.length === 6) {
        const code = Number.parseInt(string.escape.slice(2), 16);
        string.text += String.fromCharCode(code);
        string.escape = "";
    }

    return true;
}

/** Reads one character of a `//` or block comment. */
function readCommentCharacter(reader: JsonReaderType, character: string): void {
    const comment = reader.comment;
    if (comment === "start") {
        reader.comment =
            character === "/" ? "line" : character === "*" ? "block" : "";
        reader.isFailed = reader.comment === "";
    } else if (comment === "line") {
        if (character === "\n") reader.comment = "";
    } else if (comment === "star" && character === "/") {
        reader.comment = "";
    } else {
        reader.comment = character === "*" ? "star" : "block";
    }
}

/** Reads a character that is outside every string, comment and word. */
function readToken(reader: JsonReaderType, character: string): void {
    const frame = reader.frames.at(-1);
    const closers = closingQuotes.get(character);
    const startsItem =
        closers !== undefined ||
        "{[".includes(character) ||
        isWordCharacter(character);
    if (frame?.expects === "comma" && startsItem) {
        // The comma is missing.
        frame.expects = Array.isArray(frame.value) ? "value" : "key";
    }

    const takesText =
        frame === undefined
            ? !reader.hasRoot
            : frame.expects === "value" || frame.expects === "key";

    if (/\s/.test(character)) return;

    // A key that no plain word follows, or the `\"` of escaped JSON.
    const isAfterKey = frame?.expects === "colon";
    if (
        (isAfterKey && !/[\p{L}/]/u.test(character)) ||
        (frame?.expects === "key" && character === "\\")
    ) {
        reader.isClearlyJson = true;
    }

    if (character === "\\" && frame?.expects === "key") {
        reader.isFailed = true;
    } else if (character === "/") {
        reader.comment = "start";
    } else if (character === "{" || character === "[") {
        openContainer(reader, character);
    } else if (character === "}" || character === "]") {
        closeContainer(reader, character === "]");
    } else if (character === ":" && frame?.expects === "colon") {
        frame.expects = "value";
    } else if (character === "," && frame?.expects === "comma") {
        reader.isClearlyJson = true;
        frame.expects = Array.isArray(frame.value) ? "value" : "key";
    } else if (character === "`" && isKeyValue(frame)) {
        // Only the value of a key, so that Markdown code in prose stays prose.
        reader.string = { closers: "`", text: "", escape: "", quote: "" };
    } else if (closers && takesText) {
        reader.string = { closers, text: "", escape: "", quote: "" };
    } else if (isWordCharacter(character) && (takesText || isAfterKey)) {
        // A word after a key is read too: `true` there is not prose.
        reader.word = character;
    } else {
        reader.isFailed = true;
    }
}

/** Reports whether the reader waits for the value of a key of an object. */
function isKeyValue(frame: FrameType | undefined): boolean {
    return frame?.expects === "value" && !Array.isArray(frame.value);
}

/** Opens an object or array where a value is expected. */
function openContainer(reader: JsonReaderType, character: string): void {
    const frame = reader.frames.at(-1);
    const takesValue =
        frame === undefined ? !reader.hasRoot : frame.expects === "value";
    if (!takesValue || reader.frames.length >= maximumDepth) {
        reader.isFailed = true;
        return;
    }

    if (frame && Array.isArray(frame.value) && frame.value.length === 0) {
        reader.isClearlyJson = true;
    }

    const isArray = character === "[";
    const value = isArray ? [] : {};
    addValue(reader, value);
    reader.frames.push({ value, expects: isArray ? "value" : "key", key: "" });
}

/**
 * Closes the nearest open array or object of the closer's kind, together with
 * any left open inside it.
 */
function closeContainer(reader: JsonReaderType, isArray: boolean): void {
    const top = reader.frames.at(-1);
    let index = reader.frames.length - 1;
    while (
        index >= 0 &&
        Array.isArray(reader.frames[index]!.value) !== isArray
    ) {
        index -= 1;
    }

    const lacksValue =
        top?.expects === "colon" ||
        (top?.expects === "value" && !Array.isArray(top.value));
    if (index < 0 || lacksValue) {
        reader.hasStrayCloser = index < 0;
        reader.isFailed = true;
        return;
    }

    reader.frames.length = index;
    reader.isDone = index === 0;
}

/** Ends a bare word, which is a key, a literal or a number. */
function endWord(reader: JsonReaderType): void {
    const word = reader.word;
    reader.word = "";
    const frame = reader.frames.at(-1);
    if (frame?.expects === "colon") {
        reader.isClearlyJson ||= literals.has(word);
        reader.isFailed = true;
        return;
    }

    if (frame && isPlaceholder(frame, word)) {
        frame.expects = "comma";
        return;
    }

    if (frame?.expects === "key") {
        frame.key = word;
        frame.expects = "colon";
        reader.isFailed = !/^[\w$-]+$/.test(word);
        return;
    }

    const read = readWord(word);
    if (read === undefined) {
        reader.isFailed = true;
        return;
    }

    addValue(reader, read.value);
    reader.isDone = frame === undefined;
}

/**
 * Reports whether `word` is a `...` that stands for more items. It needs an item
 * before it, so that `[...]` in prose is not read as an empty array.
 */
function isPlaceholder(frame: FrameType, word: string): boolean {
    if (word !== "..." && word !== "…") return false;

    return Array.isArray(frame.value)
        ? frame.expects === "value" && frame.value.length > 0
        : frame.expects === "key" && frame.key !== "";
}

/**
 * Returns the value of a literal or number, or `undefined` for another word.
 * `.5` and `5.` are numbers. A number with a leading zero, such as `02134`, stays text, so no digit is lost.
 */
function readWord(word: string): { value: unknown } | undefined {
    const literal = literals.get(word);
    if (literal !== undefined) return { value: literal };

    if (!/^-?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(word)) return undefined;

    return { value: /^-?0\d/.test(word) ? word : Number(word) };
}

/** Reports whether `word` is the start of a literal or number. */
function isCutOffWord(word: string): boolean {
    return (
        /^-?((\d+(\.\d*)?|\.\d+)([eE][+-]?\d*)?)?$/.test(word) ||
        /^\.{1,3}$/.test(word) ||
        [...literals.keys()].some((literal) => literal.startsWith(word))
    );
}

/** Puts a value into the open container, or makes it the root. */
function addValue(reader: JsonReaderType, value: unknown): void {
    const frame = reader.frames.at(-1);
    if (frame === undefined) {
        reader.root = value;
        reader.hasRoot = true;
        return;
    }

    putValue(frame.value, frame.key, value);
    frame.expects = "comma";
}

/** Appends to an array, or sets a key of an object, never `__proto__`. */
function putValue(
    container: FrameType["value"],
    key: string,
    value: unknown,
): void {
    if (Array.isArray(container)) container.push(value);
    else if (key !== "__proto__") container[key] = value;
}

/** Returns a shallow copy of an array or object. */
function copyContainer(container: FrameType["value"]): FrameType["value"] {
    return Array.isArray(container) ? [...container] : { ...container };
}

/** Reports whether a character may be part of a bare word. */
function isWordCharacter(character: string): boolean {
    return !/[\s,:[\]{}"'“”‘’/]/.test(character);
}
