export type IsEmailArgumentsType = {
    /** The text this function reads. */
    text: string;
    /**
     * When `true`, `Name <user@example.com>` is accepted. The address inside
     * the angles uses the same rules as a bare address.
     *
     * @defaultValue false
     */
    allowDisplayName?: boolean;
    /**
     * When `true`, the domain must contain a dot and a top-level label of at
     * least two letters.
     *
     * @defaultValue true
     */
    requireTopLevelDomain?: boolean;
    /**
     * When `true`, a domain of `[IPv4]` or `[IPv6]` is accepted.
     *
     * @defaultValue false
     */
    allowIpDomain?: boolean;
    /**
     * When `true`, Unicode letters and numbers are allowed in the local part.
     * The domain has its own option, `allowInternationalDomain`.
     *
     * @defaultValue true
     */
    allowUtf8LocalPart?: boolean;
    /**
     * When `true`, letters of any script are allowed in the domain, such as
     * `user@münchen.de`.
     *
     * @defaultValue false
     */
    allowInternationalDomain?: boolean;
};
