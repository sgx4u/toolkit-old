# Function reference

Every function `@sgx4u/url-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                                     | What it does                                                                    |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| [`buildUrl`](./src/build-url/build-url.ts)                                                   | Builds a URL from a base, a path, a query and a fragment.                       |
| [`formatDataUrl`](./src/format-data-url/format-data-url.ts)                                  | Writes a `data:` URL from text or bytes.                                        |
| [`formatMailtoUrl`](./src/format-mailto-url/format-mailto-url.ts)                            | Writes a `mailto:` URL that opens a ready message.                              |
| [`formatPathPattern`](./src/format-path-pattern/format-path-pattern.ts)                      | Fills a path pattern such as `/users/:id` with encoded parameters.              |
| [`formatQueryString`](./src/format-query-string/format-query-string.ts)                      | Writes an object as a query string, without the leading `?`.                    |
| [`formatUrlForDisplay`](./src/format-url-for-display/format-url-for-display.ts)              | Writes a URL short and readable, such as `example.com/docs`.                    |
| [`getPathSegments`](./src/get-path-segments/get-path-segments.ts)                            | Lists the decoded segments of the path of a URL.                                |
| [`getRegistrableDomain`](./src/get-registrable-domain/get-registrable-domain.ts)             | Gives the registrable domain of a URL or a host, such as `example.co.uk`.       |
| [`isExternalUrl`](./src/is-external-url/is-external-url.ts)                                  | Reports whether a link leaves your own site.                                    |
| [`isSafeUrlScheme`](./src/is-safe-url-scheme/is-safe-url-scheme.ts)                          | Reports whether the scheme of a URL is safe to put in a link.                   |
| [`joinUrl`](./src/join-url/join-url.ts)                                                      | Joins a base and path parts with exactly one slash between them.                |
| [`matchPathPattern`](./src/match-path-pattern/match-path-pattern.ts)                         | Matches a path against a pattern such as `/users/:id` and gives its parameters. |
| [`matchesUrlPattern`](./src/matches-url-pattern/matches-url-pattern.ts)                      | Reports whether a URL fits one of the patterns of an allowlist.                 |
| [`normalizeUrl`](./src/normalize-url/normalize-url.ts)                                       | Writes a URL in one canonical form, so URLs that mean the same compare equal.   |
| [`parseDataUrl`](./src/parse-data-url/parse-data-url.ts)                                     | Reads the type and the bytes of a `data:` URL.                                  |
| [`parseQueryString`](./src/parse-query-string/parse-query-string.ts)                         | Parses a query string into an object.                                           |
| [`removeTrackingParameters`](./src/remove-tracking-parameters/remove-tracking-parameters.ts) | Removes tracking parameters such as `utm_source`, `gclid` and `fbclid`.         |
| [`sanitizeUrl`](./src/sanitize-url/sanitize-url.ts)                                          | Gives a URL that is safe to put in a link, or `about:blank`.                    |
| [`setQueryParameters`](./src/set-query-parameters/set-query-parameters.ts)                   | Adds, replaces or removes query parameters of a URL.                            |
| [`withProtocol`](./src/with-protocol/with-protocol.ts)                                       | Adds a scheme to a host or URL that has none.                                   |
