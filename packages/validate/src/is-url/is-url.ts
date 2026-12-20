import { readTextArguments } from "../utils/arguments.util.js";
import { matchesUrl } from "../utils/url.util.js";
import type { IsUrlArgumentsType } from "./is-url.type.js";

const defaultProtocols = ["http", "https"];

/**
 * Reports whether text is a complete URL, written as it should be.
 *
 * The call takes the text itself or one arguments object. The URL parser
 * repairs what it reads: it drops line breaks and outer spaces, turns `\`
 * into `/`, and reads `http:example.com` as `http://example.com`. It also
 * drops hidden characters from the host and turns `127.1` into `127.0.0.1`.
 * Text that needs such a repair is rejected, so an accepted value means the
 * same to every reader. The default protocols are `http` and `https`, a
 * protocol is required, a top-level domain is required, and localhost, IP
 * hosts, and credentials are rejected. When `requireProtocol` is false, a
 * value without `://` after a protocol is read with `https://` in front, and
 * the protocol allow-list is applied to that URL. Empty text and any other
 * shape give `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isUrl("https://example.com/path") // true
 * isUrl({ text: "example.com:8080/path", requireProtocol: false }) // true
 * isUrl("ftp://example.com") // false
 * isUrl("http:example.com") // false
 * @see {@link isFqdn} Checks a hostname without a scheme.
 * @see {@link isIp} Checks an IP address that a URL host may carry.
 * @see {@link isMailtoUri} Checks a `mailto:` URL.
 * @see {@link isEmail} Checks an email address.
 * @see {@link extractUrls} Finds URLs that pass the default check.
 */
export function isUrl(input: string | IsUrlArgumentsType): boolean {
    const {
        text,
        protocols = defaultProtocols,
        requireProtocol = true,
        requireTopLevelDomain = true,
        allowLocalhost = false,
        allowCredentials = false,
        allowIp = false,
    } = readTextArguments<IsUrlArgumentsType>(input);

    return matchesUrl({
        text,
        protocols,
        requireProtocol,
        requireTopLevelDomain,
        allowLocalhost,
        allowCredentials,
        allowIp,
    });
}
