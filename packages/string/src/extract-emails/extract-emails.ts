import { matchesEmail } from "../utils/email.util.js";

const localCharacterExpression = /^[\p{L}\p{M}\p{N}!#$%&'*+/=?^_`{|}~.-]$/u;

/**
 * Finds email addresses in the text.
 *
 * Each result uses the same practical rules as the default `isEmail`
 * check. An address ends at the first character that cannot be in one.
 * Matches are returned in order and do not share a span. An input with no
 * address returns `[]`. Nothing throws and no input is mutated.
 *
 * @example
 * extractEmails("a@b.co and c@d.co") // ["a@b.co", "c@d.co"]
 * extractEmails("mail a@b.com.") // ["a@b.com"]
 * extractEmails("none") // []
 * @see {@link extractUrls} Finds `http` and `https` URLs.
 * @see {@link extractHashtags} Finds hashtags.
 * @see {@link extractMentions} Finds `@` mentions.
 * @see {@link isEmail} Checks one address with the same default rules.
 */
export function extractEmails(text: string): string[] {
    const results: string[] = [];
    let previousEnd = 0;
    let atIndex = text.indexOf("@");
    while (atIndex !== -1) {
        const start = findLocalPartStart({
            text,
            atIndex,
            minimum: previousEnd,
        });
        const end = findDomainEnd({ text, atIndex });
        const candidate = text.slice(start, end);
        if (isDefaultEmail(candidate)) results.push(candidate);

        previousEnd = end;
        atIndex = text.indexOf("@", end);
    }

    return results;
}

/**
 * Whether `text` is one practical email address, with the default rules of
 * `isEmail`.
 */
function isDefaultEmail(text: string): boolean {
    return matchesEmail({
        text,
        allowDisplayName: false,
        requireTopLevelDomain: true,
        allowIpDomain: false,
        allowUtf8LocalPart: true,
        allowInternationalDomain: false,
    });
}

/** Index where the local part before `atIndex` starts. */
function findLocalPartStart({
    text,
    atIndex,
    minimum,
}: {
    text: string;
    atIndex: number;
    minimum: number;
}): number {
    let start = atIndex;
    while (start > minimum) {
        const character = Array.from(
            text.slice(Math.max(minimum, start - 2), start),
        ).at(-1) as string;
        if (!localCharacterExpression.test(character)) break;

        start -= character.length;
    }

    while (start < atIndex && "'`./".includes(text.charAt(start))) start += 1;

    return start;
}

/**
 * Index after the domain that follows `atIndex`, without trailing dots
 * and hyphens.
 */
function findDomainEnd({
    text,
    atIndex,
}: {
    text: string;
    atIndex: number;
}): number {
    let end = atIndex + 1;
    while (isDomainScanCharacter(text.charAt(end))) end += 1;
    while (end > atIndex + 1 && isDotOrHyphen(text.charAt(end - 1))) end -= 1;

    return end;
}

/** Whether `character` is an ASCII letter or digit. */
function isAsciiLetterOrDigit(character: string): boolean {
    return (
        (character >= "A" && character <= "Z") ||
        (character >= "a" && character <= "z") ||
        (character >= "0" && character <= "9")
    );
}

/** Whether `character` may continue a scanned domain. */
function isDomainScanCharacter(character: string): boolean {
    return isAsciiLetterOrDigit(character) || isDotOrHyphen(character);
}

/** Whether `character` is a dot or a hyphen. */
function isDotOrHyphen(character: string): boolean {
    return character === "." || character === "-";
}
