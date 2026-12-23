<div align="center">
<h1 align="center">⚙️ @sgx4u/http-toolkit ⚙️</h1>

<h3 align="center">Reads and writes HTTP headers, cookies, statuses, media types, errors and CORS.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/http-toolkit` handles the data around an HTTP request: statuses and errors, media types, content negotiation, cookies, caching and ranges, authorization, CORS and a Content Security Policy, retries and rate limits, and the client's address and browser. It sends nothing, so it works with any client and any server. Every function is a named export of one entry point, so a bundler keeps only the ones you import. It depends on `@sgx4u/date-time-toolkit` for HTTP dates and `@sgx4u/encoding-toolkit` for Base64.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/http-toolkit       # pnpm
npm install @sgx4u/http-toolkit    # npm
yarn add @sgx4u/http-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    formatSetCookieHeader,
    getRateLimitReset,
    HttpError,
    negotiateContentType,
    parseCookieHeader,
    toProblemDetails,
} from "@sgx4u/http-toolkit";

parseCookieHeader("theme=dark; id=a1");
// { theme: "dark", id: "a1" }

formatSetCookieHeader({ name: "id", value: "a1", path: "/", isHttpOnly: true });
// "id=a1; Path=/; HttpOnly"

negotiateContentType({
    header: "text/html",
    supported: ["application/json", "text/html"],
});
// "text/html"

toProblemDetails(new HttpError({ status: 404, message: "No such user" }));
// { title: "Not Found", detail: "No such user", status: 404 }

getRateLimitReset({ headers: { "retry-after": "2" } });
// 2000
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and nothing throws.** No function changes its input, and every list or object it makes is a separate one.
- **The value, not the header.** A function takes the text after the colon. One that reads several headers takes a `Headers` object or a plain record.
- **Bad input gives `undefined`.** A header that cannot be read gives `undefined`, and in a list, such as `Link` or `Accept`, a bad entry is skipped.
- **A writer refuses what would break a header.** It gives `undefined` for a name or a value with a line break or a character that the header cannot hold there, so data cannot add a header, an attribute or a directive.
- **Waits are milliseconds.** `getRetryAfter` and `getRateLimitReset` give a number to pass to a timer, or `undefined`.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/FUNCTIONS.md) lists all 39 exports, 37 functions with the `HttpError` class and `HTTP_STATUS`, in one table; `pnpm functions` writes it and these lines.

<h3 id="statuses-and-errors">Statuses, methods and errors</h3>

Name a status, shape an error and keep headers.

- [`HTTP_STATUS`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/constants/http-status.constant.ts) — The registered HTTP status codes by name.
- [`HttpError`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/http-error/http-error.ts) — An error for an HTTP answer, with its `status`, `statusText`, `headers` and `details`.
- [`getStatusText`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/get-status-text/get-status-text.ts) — Returns the reason phrase of a status code, such as `Not Found` for 404.
- [`headersToObject`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/headers-to-object/headers-to-object.ts) — Turns headers into a plain object, keeping repeated values.
- [`isHttpError`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/is-http-error/is-http-error.ts) — Tells whether a value is an `HttpError`, also one from another copy of the package or another realm.
- [`toProblemDetails`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/to-problem-details/to-problem-details.ts) — Writes an error as an RFC 9457 problem details object, safe to send.
- [`parseProblemDetails`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/parse-problem-details/parse-problem-details.ts) — Reads a problem details body (RFC 9457), or returns `undefined`.
- [`isIdempotentMethod`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/is-idempotent-method/is-idempotent-method.ts) — Tells whether a request of this method may be sent again with the same effect.

<h3 id="media-types">Media types</h3>

Read a media type and map it to a file name.

- [`parseContentType`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/parse-content-type/parse-content-type.ts) — Reads a `Content-Type` value: the media type, its suffix, `charset`, `boundary` and every parameter.
- [`getMimeType`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/get-mime-type/get-mime-type.ts) — Returns the media type for a file name, a path or an extension.
- [`getExtension`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/get-extension/get-extension.ts) — Returns the usual file extension for a media type, without the dot.
- [`isJsonMimeType`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/is-json-mime-type/is-json-mime-type.ts) — Tells whether a media type holds JSON.
- [`isTextMimeType`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/is-text-mime-type/is-text-mime-type.ts) — Tells whether a media type is text, so a body of it can be read as a string.
- [`getMimeCategory`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/get-mime-category/get-mime-category.ts) — Returns the group of a media type: `image`, `video`, `audio`, `text`, `font`, `document`, `archive` or `other`.

<h3 id="negotiation">Content negotiation</h3>

Pick what to send, and name a download.

- [`parseAcceptHeader`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/parse-accept-header/parse-accept-header.ts) — Reads an `Accept` header as media ranges, best first.
- [`negotiateContentType`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/negotiate-content-type/negotiate-content-type.ts) — Picks the best media type a server offers for an `Accept` header.
- [`parseAcceptLanguage`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/parse-accept-language/parse-accept-language.ts) — Reads an `Accept-Language` header as language ranges, highest quality first.
- [`negotiateLanguage`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/negotiate-language/negotiate-language.ts) — Picks the best supported language for an `Accept-Language` header.
- [`parseContentDisposition`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/parse-content-disposition/parse-content-disposition.ts) — Reads a `Content-Disposition` value: the disposition and the file name.
- [`formatContentDisposition`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/format-content-disposition/format-content-disposition.ts) — Writes a `Content-Disposition` value for a download.

<h3 id="cookies">Cookies</h3>

Read and write cookies.

- [`parseCookieHeader`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/parse-cookie-header/parse-cookie-header.ts) — Reads the cookies of a request `Cookie` header as an object.
- [`parseSetCookieHeader`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/parse-set-cookie-header/parse-set-cookie-header.ts) — Reads one `Set-Cookie` value: the name, the value and the attributes.
- [`formatSetCookieHeader`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/format-set-cookie-header/format-set-cookie-header.ts) — Writes a `Set-Cookie` value.

<h3 id="caching">Caching and ranges</h3>

Answer conditional and partial requests.

- [`parseCacheControl`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/parse-cache-control/parse-cache-control.ts) — Reads the directives of a `Cache-Control` header as typed fields.
- [`formatCacheControl`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/format-cache-control/format-cache-control.ts) — Writes a `Cache-Control` value from typed directives.
- [`isFreshRequest`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/is-fresh-request/is-fresh-request.ts) — Tells whether the client's copy is current, so a `GET` or `HEAD` can be answered with 304 and no body.
- [`parseRangeHeader`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/parse-range-header/parse-range-header.ts) — Returns the byte ranges a `Range` header asks for in a body of a known size.

<h3 id="authorization-links-and-proxies">Authorization, links and proxies</h3>

Read credentials, links and what proxies report.

- [`parseAuthorizationHeader`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/parse-authorization-header/parse-authorization-header.ts) — Reads an `Authorization` value: the scheme and the credentials.
- [`parseLinkHeader`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/parse-link-header/parse-link-header.ts) — Reads an HTTP `Link` header (RFC 8288) as a list of links, in order.
- [`formatLinkHeader`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/format-link-header/format-link-header.ts) — Writes a `Link` header from a list of links.
- [`parseForwardedHeader`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/parse-forwarded-header/parse-forwarded-header.ts) — Reads the hops of a `Forwarded` header (RFC 7239), the client's end first.
- [`getClientIpAddress`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/get-client-ip-address/get-client-ip-address.ts) — Returns the IP address of the client, as your own proxies report it.
- [`parseUserAgent`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/parse-user-agent/parse-user-agent.ts) — Reads a `User-Agent` header: the browser, the system, the kind of device and whether it is a bot.

<h3 id="browser-security">Browser security</h3>

Write the headers that limit what a browser allows.

- [`getCorsHeaders`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/get-cors-headers/get-cors-headers.ts) — Returns the CORS response headers for a request, as a plain object.
- [`formatContentSecurityPolicy`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/format-content-security-policy/format-content-security-policy.ts) — Writes a `Content-Security-Policy` value.

<h3 id="retries-and-rate-limits">Retries and rate limits</h3>

Tell whether to send a request again, and when.

- [`getRetryAfter`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/get-retry-after/get-retry-after.ts) — Reads a `Retry-After` value as the milliseconds to wait.
- [`getRateLimitReset`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/get-rate-limit-reset/get-rate-limit-reset.ts) — Returns the milliseconds the rate-limit headers of a response ask to wait.
- [`isRetryableStatus`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/is-retryable-status/is-retryable-status.ts) — Reports whether a request that got this HTTP status is worth sending again.
- [`isNetworkError`](https://github.com/sgx4u/toolkit/blob/release/http-toolkit/v1/packages/http/src/is-network-error/is-network-error.ts) — Tells whether a thrown value is a failed connection of `fetch`, which a caller may retry.

<br />

<h2 id="runtime-support">🌐 Runtime support</h2>

Runtime: `universal`. Universal code uses web standards and runs in browsers, workers, and Node. Node code may use Node built-ins.

<br />

<h2 id="contributing">🤝 Contributing</h2>

Repository rules are in [CONTRIBUTING.md](https://github.com/sgx4u/toolkit/blob/develop/CONTRIBUTING.md).

Owner: `@sgx4u`

<br />

<h2 id="license">📄 License</h2>

[MIT](https://github.com/sgx4u/toolkit/blob/develop/LICENSE) © 2026 Subhajit Ghosh
