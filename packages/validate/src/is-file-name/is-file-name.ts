import { readTextArguments } from "../utils/arguments.util.js";
import { toAsciiUpperCase } from "../utils/ascii-case.util.js";
import type {
    FileNamePlatformType,
    IsFileNameArgumentsType,
} from "./is-file-name.type.js";

const windowsReservedCharacters: ReadonlySet<string> = new Set([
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

/**
 * Reports whether text can be one file name.
 *
 * The call takes the text itself or one arguments object. `platform` is
 * `"windows"`, `"macos"` or `"linux"`; without it, the name must work on
 * all three. The name is not empty, not `.` or `..`, and holds no `/`, NUL or
 * invisible direction character: U+061C, U+200E, U+200F, U+202A through
 * U+202E and U+2066 through U+2069 can make `gpj.exe` look like `exe.jpg`.
 * No system refuses those, but a name that reads as another name is unsafe
 * to show. Windows also refuses `<>:"\\|?*`, control characters, a trailing
 * space or dot, and the device names `CON`, `PRN`, `AUX`, `NUL`, `COM1`
 * through `COM9`, `LPT1` through `LPT9` and their superscript-digit forms,
 * also with an extension. It refuses `CONIN$` and `CONOUT$` as well, which
 * Windows opens as the console instead of a file. macOS also refuses `:`. The length is at most
 * 255 UTF-16 code units on Windows and macOS and 255 UTF-8 bytes on Linux.
 * The string package's `toFilename` keeps direction characters, so remove them
 * from its input when its result must pass this check.
 * Empty text and any other shape give `false`. Nothing throws and no input
 * is mutated.
 *
 * @example
 * isFileName("report.txt") // true
 * isFileName("CON") // false
 * isFileName({ text: "a:b", platform: "linux" }) // true
 * isFileName({ text: "a:b", platform: "macos" }) // false
 * @see {@link isSlug} Checks a slug, which is a different kind of name.
 * @see {@link isSafeRelativePath} Checks a relative path of file names.
 */
export function isFileName(input: string | IsFileNameArgumentsType): boolean {
    const { text, platform } =
        readTextArguments<IsFileNameArgumentsType>(input);
    if (platform === undefined) {
        return (
            matchesPlatform(text, "windows") &&
            matchesPlatform(text, "macos") &&
            matchesPlatform(text, "linux")
        );
    }
    if (
        platform === "windows" ||
        platform === "macos" ||
        platform === "linux"
    ) {
        return matchesPlatform(text, platform);
    }

    return false;
}

/** Whether `text` is one file name on `platform`. */
function matchesPlatform(
    text: string,
    platform: FileNamePlatformType,
): boolean {
    if (text.length === 0 || text === "." || text === "..") return false;
    if (hasSlashOrNul(text) || hasDirectionControl(text)) return false;
    if (platform === "windows") return isWindowsFileName(text);
    if (platform === "macos") return isMacosFileName(text);

    return countUtf8Bytes(text) <= 255;
}

/** Whether `text` holds `/` or NUL. */
function hasSlashOrNul(text: string): boolean {
    for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        if (code === 47 || code === 0) return true;
    }

    return false;
}

/** Whether `text` holds a Unicode `Bidi_Control` character. */
function hasDirectionControl(text: string): boolean {
    return /\p{Bidi_Control}/u.test(text);
}

/** Windows file-name rules, after the shared checks. */
function isWindowsFileName(text: string): boolean {
    if (text.length > 255) return false;
    if (text.endsWith(" ") || text.endsWith(".")) return false;
    if (hasWindowsReservedOrControl(text)) return false;

    return !isReservedDeviceName(text);
}

/** macOS file-name rules, after the shared checks. */
function isMacosFileName(text: string): boolean {
    if (text.length > 255) return false;

    return !text.includes(":");
}

/** Whether `text` holds a Windows reserved character or a control. */
function hasWindowsReservedOrControl(text: string): boolean {
    for (const character of text) {
        if (windowsReservedCharacters.has(character)) return true;

        const codePoint = character.codePointAt(0) as number;
        if (
            (codePoint >= 0 && codePoint <= 0x1f) ||
            (codePoint >= 0x7f && codePoint <= 0x9f)
        ) {
            return true;
        }
    }

    return false;
}

/** Whether Windows reserves the stem of `text`. */
function isReservedDeviceName(text: string): boolean {
    const dotIndex = text.indexOf(".");
    const stem = dotIndex === -1 ? text : text.slice(0, dotIndex);

    return reservedDeviceNames.has(toAsciiUpperCase(stem));
}

/** The UTF-8 byte length of `text`. A lone surrogate counts as three bytes. */
function countUtf8Bytes(text: string): number {
    return new TextEncoder().encode(text).length;
}
