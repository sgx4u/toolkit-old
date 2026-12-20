import { readTextArguments } from "../utils/arguments.util.js";
import type { IsSemVerArgumentsType } from "./is-sem-ver.type.js";

/**
 * Reports whether the text is a Semantic Versioning 2.0.0 version.
 *
 * The call takes the text itself or one arguments object. Major, minor
 * and patch are numeric identifiers without leading zeros. A pre-release
 * and a build suffix are optional. A leading `v` is rejected unless
 * `allowPrefixV` is `true`. Empty text gives `false`. Nothing throws and
 * no input is mutated.
 *
 * @example
 * isSemVer("1.2.3") // true
 * isSemVer("1.2.3-alpha.1+build") // true
 * isSemVer("v1.2.3") // false
 * isSemVer({ text: "v1.2.3", allowPrefixV: true }) // true
 * isSemVer("1.2") // false
 * @see {@link isNumericString} Checks a single ASCII number.
 */
export function isSemVer(input: string | IsSemVerArgumentsType): boolean {
    const { text, allowPrefixV = false } =
        readTextArguments<IsSemVerArgumentsType>(input);

    return matchesSemVer(text, allowPrefixV);
}

/** Whether `text` is SemVer, with an optional leading `v` or `V`. */
function matchesSemVer(text: string, allowPrefixV: boolean): boolean {
    let rest = text;
    if (allowPrefixV && (rest.startsWith("v") || rest.startsWith("V"))) {
        rest = rest.slice(1);
    }

    const plus = rest.indexOf("+");
    let core = rest;
    if (plus !== -1) {
        if (!isBuild(rest.slice(plus + 1))) return false;
        core = rest.slice(0, plus);
    }

    const hyphen = core.indexOf("-");
    let version = core;
    if (hyphen !== -1) {
        if (!isPrerelease(core.slice(hyphen + 1))) return false;
        version = core.slice(0, hyphen);
    }

    return isCoreVersion(version);
}

/** Whether `text` is `major.minor.patch` with no leading zeros. */
function isCoreVersion(text: string): boolean {
    const parts = text.split(".");
    if (parts.length !== 3) return false;

    return parts.every((part) => isNumericIdentifier(part));
}

/** Whether `text` is a dot-separated pre-release. */
function isPrerelease(text: string): boolean {
    if (text.length === 0) return false;

    return text.split(".").every((part) => isPrereleaseIdentifier(part));
}

/** Whether `text` is a dot-separated build suffix. */
function isBuild(text: string): boolean {
    if (text.length === 0) return false;

    return text.split(".").every((part) => isBuildIdentifier(part));
}

/** Whether `text` is `0` or a digit string with no leading zero. */
function isNumericIdentifier(text: string): boolean {
    if (text.length === 0) return false;
    if (text === "0") return true;
    if (text.charAt(0) === "0") return false;

    return isAsciiDigits(text);
}

/**
 * Whether `text` is a pre-release identifier: alphanumeric with hyphens,
 * and no leading zero when it is all digits.
 */
function isPrereleaseIdentifier(text: string): boolean {
    if (!isBuildIdentifier(text)) return false;
    if (isAsciiDigits(text) && text.length > 1 && text.charAt(0) === "0") {
        return false;
    }

    return true;
}

/** Whether `text` is one or more `0-9A-Za-z-` characters. */
function isBuildIdentifier(text: string): boolean {
    if (text.length === 0) return false;

    for (let index = 0; index < text.length; index += 1) {
        if (!isSemVerCode(text.charCodeAt(index))) return false;
    }

    return true;
}

/** Whether every character is an ASCII digit. */
function isAsciiDigits(text: string): boolean {
    for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        if (code < 48 || code > 57) return false;
    }

    return true;
}

/** Whether `code` is `0-9`, `A-Z`, `a-z` or `-`. */
function isSemVerCode(code: number): boolean {
    return (
        (code >= 48 && code <= 57) ||
        (code >= 65 && code <= 90) ||
        (code >= 97 && code <= 122) ||
        code === 45
    );
}
