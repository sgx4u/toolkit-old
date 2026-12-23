<div align="center">
<h1 align="center">⚙️ How @sgx4u/http-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [Refusing a bad value](#writers)
- [Picking a language](#language)
- [Cookies](#cookies)
- [Errors](#errors)
- [Trusting proxies](#proxies)
- [Reading links](#links)
- [Waiting before a retry](#waiting)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="writers">🛡️ Refusing a bad value</h2>

A function that writes a header gives `undefined` for a name or a value that would break it, so text from a user cannot add a header, a cookie attribute or a policy directive.

```ts
import { formatSetCookieHeader } from "@sgx4u/http-toolkit";

formatSetCookieHeader({ name: "id", value: "a1", path: "/; Domain=a.com" });
// undefined
```

<br />

<h2 id="language">🗣️ Picking a language</h2>

Each range is tried from the highest quality down. `en` can pick `en-US`, and `zh-TW` picks `zh-Hant`, because `Intl.Locale` knows the script of a region. A range with no closer match takes another region of its language. A range with `q=0` is one the person refuses.

```ts
import { negotiateLanguage } from "@sgx4u/http-toolkit";

negotiateLanguage({ header: "en", supported: ["en-US", "fr"] });
// "en-US"

negotiateLanguage({ header: "en-GB", supported: ["fr", "en-US"] });
// "en-US"

negotiateLanguage({ header: "*, fr;q=0", supported: ["fr", "de"] });
// "de"
```

<br />

<h2 id="cookies">🍪 Cookies</h2>

Values are percent-encoded when written and decoded when read. A cookie whose name and encoded value are over 4096 bytes together is not written, because browsers drop it. Read the cookies a server sets from `response.headers.getSetCookie()`, one value at a time.

```ts
import { parseSetCookieHeader } from "@sgx4u/http-toolkit";

parseSetCookieHeader("id=a%20b; Path=/")?.value;
// "a b"
```

<br />

<h2 id="errors">🧯 Errors</h2>

Throw an `HttpError` and turn it into a body with `toProblemDetails`. The message of a server error, and of any other error, stays on the server.

```ts
import { HttpError, toProblemDetails } from "@sgx4u/http-toolkit";

toProblemDetails(new HttpError({ status: 503, message: "db is down" }));
// { title: "Service Unavailable", status: 503 }
```

<br />

<h2 id="proxies">🧭 Trusting proxies</h2>

A client can send `X-Forwarded-For` with any address in it. Say how many proxies of your own add to it, and the entries in front are not looked at.

```ts
import { getClientIpAddress } from "@sgx4u/http-toolkit";

getClientIpAddress({
    headers: { "x-forwarded-for": "6.6.6.6, 203.0.113.7" },
    trustedProxyCount: 1,
});
// "203.0.113.7"
```

<br />

<h2 id="links">🔗 Reading links</h2>

The result is a list, so a link without `rel` is kept. Find the one you need by its relation.

```ts
import { parseLinkHeader } from "@sgx4u/http-toolkit";

parseLinkHeader('<https://example.com/2>; rel="next"').find((link) =>
    link.rel.includes("next"),
)?.url;
// "https://example.com/2"
```

<br />

<h2 id="waiting">⏳ Waiting before a retry</h2>

`isRetryableStatus` says whether a status is worth another try, and `getRateLimitReset` reads how long to wait, in milliseconds. It knows `Retry-After`, the reset headers of OpenAI, Groq, Anthropic, GitHub and Discord and the IETF `RateLimit` headers, and the longest wait wins. `isNetworkError` says whether a `fetch` failed before an answer came. To retry a request, use it with `retry` of [`@sgx4u/async-toolkit`](../async/README.md).

```ts
import { getRateLimitReset, isRetryableStatus } from "@sgx4u/http-toolkit";

isRetryableStatus(503);
// true

getRateLimitReset({
    headers: new Headers({
        "x-ratelimit-reset-requests": "1s",
        "x-ratelimit-reset-tokens": "6m0s",
    }),
});
// 360000
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/http-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. It depends only on `@sgx4u/date-time-toolkit` for HTTP dates and `@sgx4u/encoding-toolkit` for Base64. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
