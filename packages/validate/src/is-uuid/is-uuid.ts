import { readTextArguments } from "../utils/arguments.util.js";
import type { IsUuidArgumentsType, UuidVersionType } from "./is-uuid.type.js";

const nilUuid = "00000000-0000-0000-0000-000000000000";
const maxUuid = "ffffffff-ffff-ffff-ffff-ffffffffffff";
const urnPrefix = "urn:uuid:";

/**
 * Reports whether the text is an RFC 9562 UUID.
 *
 * The call takes the text itself or one arguments object. The text form
 * is 8-4-4-4-12 hexadecimal digits with hyphens. `"any"` accepts versions
 * 1 through 8 when the variant nibble is `8`, `9`, `a` or `b`, and also
 * accepts the nil UUID and the max UUID. A version number checks that
 * nibble. `"nil"` and `"max"` check those exact values. Braces are
 * rejected. The `urn:uuid:` prefix is accepted only when `allowUrn` is
 * `true`. Nothing throws and no input is mutated.
 *
 * @example
 * isUuid("00000000-0000-0000-0000-000000000000") // true
 * isUuid("550e8400-e29b-41d4-a716-446655440000") // true
 * isUuid({
 *     text: "550e8400-e29b-41d4-a716-446655440000",
 *     version: 4,
 * }) // true
 * isUuid("{550e8400-e29b-41d4-a716-446655440000}") // false
 * @see {@link isUlid} Checks a ULID.
 * @see {@link isCuid} Checks a CUID.
 * @see {@link isCuid2} Checks a CUID2.
 * @see {@link isNanoId} Checks a NanoID.
 * @see {@link isMongoObjectId} Checks a MongoDB ObjectId.
 */
export function isUuid(input: string | IsUuidArgumentsType): boolean {
    const {
        text,
        version = "any",
        allowUrn = false,
    } = readTextArguments<IsUuidArgumentsType>(input);

    return matchesUuid(text, version, allowUrn);
}

/** Whether `text` is a UUID for `version` and the URN flag. */
function matchesUuid(
    text: string,
    version: UuidVersionType,
    allowUrn: boolean,
): boolean {
    const identifier = stripUuidPrefix(text, allowUrn);
    if (identifier === undefined) return false;

    const normalized = identifier.toLowerCase();
    if (!isUuidShape(normalized)) return false;
    if (version === "nil") return normalized === nilUuid;
    if (version === "max") return normalized === maxUuid;
    if (version === "any") {
        if (normalized === nilUuid || normalized === maxUuid) return true;

        return hasVersion(normalized, undefined) && hasVariant(normalized);
    }
    if (
        version === 1 ||
        version === 2 ||
        version === 3 ||
        version === 4 ||
        version === 5 ||
        version === 6 ||
        version === 7 ||
        version === 8
    ) {
        return hasVersion(normalized, version) && hasVariant(normalized);
    }

    return false;
}

/**
 * Removes an optional `urn:uuid:` prefix. The result is `undefined` when a
 * prefix is present and `allowUrn` is false.
 */
function stripUuidPrefix(text: string, allowUrn: boolean): string | undefined {
    if (text.toLowerCase().startsWith(urnPrefix)) {
        if (!allowUrn) return undefined;

        return text.slice(urnPrefix.length);
    }

    return text;
}

/** Whether `text` is 8-4-4-4-12 lowercase hexadecimal digits. */
function isUuidShape(text: string): boolean {
    if (text.length !== 36) return false;
    if (
        text.charAt(8) !== "-" ||
        text.charAt(13) !== "-" ||
        text.charAt(18) !== "-" ||
        text.charAt(23) !== "-"
    ) {
        return false;
    }

    for (let index = 0; index < text.length; index += 1) {
        if (index === 8 || index === 13 || index === 18 || index === 23) {
            continue;
        }
        if (!isLowerHex(text.charCodeAt(index))) return false;
    }

    return true;
}

/** Whether the version nibble matches, or is 1 through 8 when `version` is omitted. */
function hasVersion(identifier: string, version: number | undefined): boolean {
    const nibble = identifier.charAt(14);
    if (version === undefined) return nibble >= "1" && nibble <= "8";

    return nibble === String(version);
}

/** Whether the variant nibble is the RFC 9562 value `8`, `9`, `a` or `b`. */
function hasVariant(identifier: string): boolean {
    const nibble = identifier.charAt(19);
    return nibble === "8" || nibble === "9" || nibble === "a" || nibble === "b";
}

/** Whether `code` is `0-9` or `a-f`. */
function isLowerHex(code: number): boolean {
    return (code >= 48 && code <= 57) || (code >= 97 && code <= 102);
}
