export type IsUrlArgumentsType = {
    /** The text this function reads. */
    text: string;
    /**
     * Protocol names that are accepted, without a trailing colon. Comparison
     * is case-insensitive. A trailing colon on an entry is ignored.
     *
     * @defaultValue `["http", "https"]`
     */
    protocols?: readonly string[];
    /**
     * When `true`, `text` must already include a protocol. When `false`, a
     * value without one, such as `example.com:8080/path`, is read with
     * `https://` in front.
     *
     * @defaultValue true
     */
    requireProtocol?: boolean;
    /**
     * When `true`, the hostname needs a dot and a top-level label. IP
     * addresses are not given a pass by this flag. Use `allowIp`.
     *
     * @defaultValue true
     */
    requireTopLevelDomain?: boolean;
    /**
     * When `true`, the hostname `localhost` is accepted, also with a trailing
     * dot.
     *
     * @defaultValue false
     */
    allowLocalhost?: boolean;
    /**
     * When `true`, a username or password in the URL is accepted.
     *
     * @defaultValue false
     */
    allowCredentials?: boolean;
    /**
     * When `true`, an IPv4 or IPv6 hostname is accepted.
     *
     * @defaultValue false
     */
    allowIp?: boolean;
};
