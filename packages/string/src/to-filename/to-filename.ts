import { readTextArguments } from "../utils/arguments.util.js";
import { toCount } from "../utils/count.util.js";
import { countUtf8Bytes, fitUtf8Graphemes } from "../utils/utf8.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import type { ToFilenameArgumentsType } from "./to-filename.type.js";

/**
 * Windows device names that cannot be a file stem, ignoring case.
 *
 * `COM` and `LPT` are reserved only for the digits 1 through 9, and for
 * the superscript digits that Windows reads as 1, 2, and 3.
 */
const reservedDeviceNames: ReadonlySet<string> = new Set([
    "CON",
    "PRN",
    "AUX",
    "NUL",
    "COM1",
    "COM2",
    "COM3",
    "COM4",
    "COM5",
    "COM6",
    "COM7",
    "COM8",
    "COM9",
    "LPT1",
    "LPT2",
    "LPT3",
    "LPT4",
    "LPT5",
    "LPT6",
    "LPT7",
    "LPT8",
    "LPT9",
    "COM¹",
    "COM²",
    "COM³",
    "LPT¹",
    "LPT²",
    "LPT³",
    "CONIN$",
    "CONOUT$",
]);

const reservedCharacters: ReadonlySet<string> = new Set([
    "<",
    ">",
    ":",
    '"',
    "/",
    "\\",
    "|",
    "?",
    "*",
]);

// Invisible characters no file name needs: direction marks, which can hide the
// ending, soft hyphens, zero-width spaces and fillers. Joiners, variation
// selectors and tags stay, because scripts and emoji use them.
const invisibleCharacterExpression =
    /[\p{Bidi_Control}\u00ad\u180e\u200b\u2028\u2029\u2060-\u2064\u206a-\u206f\u3164\ufeff\uffa0]/gu;

/**
 * Turns text into one safe file name.
 *
 * The call takes the text itself or one arguments object. The input should
 * be a base name, not a path. `\` and `/` are replaced; they are not
 * treated as directories. Reserved characters `<>:"/\\|?*` and control
 * characters (`U+0000`–`U+001F` and `U+007F`–`U+009F`) are replaced. A run
 * of those characters becomes one replacement. Invisible direction
 * characters such as `U+202E` are removed, so a name cannot show another
 * ending than it has, and so are zero-width spaces, soft hyphens and other
 * invisible fillers. Joiners inside emoji and words stay. Trailing ASCII spaces and
 * periods are removed. An empty result becomes `_`. `CON`, `PRN`, `AUX`,
 * `NUL`, `COM1`–`COM9`, and `LPT1`–`LPT9` (also with a superscript digit),
 * `CONIN$`, and `CONOUT$` get `_` appended to the stem, including names
 * such as `CON.txt`. A name longer than `maximumBytes` in UTF-8 is cut
 * between graphemes, and keeps its last extension when that fits. Nothing
 * throws and no input is mutated.
 *
 * @example
 * toFilename("CON.txt") // "CON_.txt"
 * toFilename("a<b>c") // "a-b-c"
 * toFilename("photo\u202Egpj.exe") // "photogpj.exe"
 * toFilename("") // "_"
 * @see {@link slugify} Builds a slug from letters and digits.
 * @see {@link getUniqueName} Returns a free name when this one is taken.
 */
export function toFilename(input: string | ToFilenameArgumentsType): string {
    const {
        text,
        replacement = "-",
        maximumBytes = 255,
    } = readTextArguments<ToFilenameArgumentsType>(input);

    return buildFilename(
        text.replace(invisibleCharacterExpression, ""),
        sanitizeReplacement(
            replacement.replace(invisibleCharacterExpression, ""),
        ),
        Math.max(1, toCount(maximumBytes)),
    );
}

/** One safe segment. */
function buildFilename(
    text: string,
    replacement: string,
    maximumBytes: number,
): string {
    let cleaned = trimTrailingDotsAndSpaces(
        replaceReservedRuns(text, replacement),
    );
    if (cleaned.length === 0) {
        cleaned = "_";
    }

    cleaned = suffixReservedDeviceName(cleaned);

    return limitFilenameBytes(cleaned, maximumBytes);
}

/** Removes reserved and control characters from a replacement. */
function sanitizeReplacement(replacement: string): string {
    let sanitized = "";
    for (const character of replacement) {
        if (!isReservedOrControl(character)) {
            sanitized += character;
        }
    }

    return sanitized;
}

/**
 * Replaces each run of reserved or control characters with one
 * replacement.
 */
function replaceReservedRuns(text: string, replacement: string): string {
    let result = "";
    let pendingReplacement = false;
    for (const character of text) {
        if (isReservedOrControl(character)) {
            pendingReplacement = true;
            continue;
        }

        if (pendingReplacement) {
            result += replacement;
            pendingReplacement = false;
        }

        result += character;
    }

    if (pendingReplacement) {
        result += replacement;
    }

    return result;
}

/** The name, with `_` inserted after a reserved stem. */
function suffixReservedDeviceName(text: string): string {
    const dotIndex = text.indexOf(".");
    const stem = dotIndex === -1 ? text : text.slice(0, dotIndex);
    if (!isReservedDeviceStem(stem)) return text;

    const extension = dotIndex === -1 ? "" : text.slice(dotIndex);
    return `${stem}_${extension}`;
}

/**
 * Shortens `text` to at most `maximumBytes` UTF-8 bytes and repairs the
 * tail.
 */
function limitFilenameBytes(text: string, maximumBytes: number): string {
    if (countUtf8Bytes(text) <= maximumBytes) return text;

    const dotIndex = text.lastIndexOf(".");
    const extension = dotIndex > 0 ? text.slice(dotIndex) : "";
    const extensionBytes = countUtf8Bytes(extension);
    if (extension.length > 0 && extensionBytes < maximumBytes) {
        const stem = fitUtf8Graphemes(
            text.slice(0, dotIndex),
            maximumBytes - extensionBytes,
        );
        return `${repairStem(stem)}${extension}`;
    }

    return repairStem(
        trimTrailingDotsAndSpaces(fitUtf8Graphemes(text, maximumBytes)),
    );
}

/**
 * Makes a cut stem safe: `_` when it is empty, and its last grapheme
 * replaced with `_` when it is a reserved device name.
 */
function repairStem(stem: string): string {
    if (stem.length === 0) return "_";
    if (!isReservedDeviceStem(stem)) return stem;

    const head = splitIntoUnits(stem, "grapheme").slice(0, -1).join("");
    return `${head}_`;
}

/** `text` without trailing ASCII spaces or periods. */
function trimTrailingDotsAndSpaces(text: string): string {
    let end = text.length;
    while (end > 0) {
        const character = text[end - 1];
        if (character !== "." && character !== " ") {
            break;
        }

        end -= 1;
    }

    return text.slice(0, end);
}

/** Whether `character` is a Windows reserved character or a control. */
function isReservedOrControl(character: string): boolean {
    if (reservedCharacters.has(character)) return true;

    const codePoint = character.codePointAt(0) as number;
    return (
        (codePoint >= 0 && codePoint <= 0x1f) ||
        (codePoint >= 0x7f && codePoint <= 0x9f)
    );
}

/** Whether Windows reserves that device name. */
function isReservedDeviceStem(stem: string): boolean {
    return reservedDeviceNames.has(
        trimTrailingDotsAndSpaces(stem).toUpperCase(),
    );
}
