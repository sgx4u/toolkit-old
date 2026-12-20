/**
 * Which RFC 9562 version `isUuid` accepts.
 *
 * `"any"` allows versions 1 through 8 with a variant nibble of `8`, `9`,
 * `a` or `b`, plus the nil and max UUIDs. A number checks that version
 * nibble. `"nil"` and `"max"` check those exact values.
 */
export type UuidVersionType =
    1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | "any" | "nil" | "max";

export type IsUuidArgumentsType = {
    /** The text this function reads. */
    text: string;
    /**
     * Which RFC 9562 version to accept.
     *
     * @defaultValue `"any"`
     */
    version?: UuidVersionType;
    /**
     * When `true`, an optional `urn:uuid:` prefix is accepted.
     *
     * The prefix is case-insensitive. Braces are never accepted.
     *
     * @defaultValue false
     */
    allowUrn?: boolean;
};
