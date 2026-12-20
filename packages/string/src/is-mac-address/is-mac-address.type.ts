/**
 * MAC address grouping accepted by `isMacAddress`.
 *
 * `"colon"` is `aa:bb:cc:dd:ee:ff`. `"hyphen"` uses `-`. `"dot"` is the
 * Cisco form `aabb.ccdd.eeff`. `"bare"` is 12 hexadecimal digits.
 * `"any"` accepts all four.
 */
export type MacAddressFormatType = "any" | "colon" | "hyphen" | "dot" | "bare";

export type IsMacAddressArgumentsType = {
    /** The text this function reads. */
    text: string;
    /**
     * Which grouping to accept.
     *
     * @defaultValue `"any"`
     */
    format?: MacAddressFormatType;
};
