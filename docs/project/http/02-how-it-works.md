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
- [Picking a language](#language)
- [Reading links](#links)
- [Waiting before a retry](#waiting)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="language">🗣️ Picking a language</h2>

Each range is tried from the highest quality down. `en-GB` can fall back to `en`, and `en` can pick `en-US`, but `en-GB` never picks its sibling `en-US`. A range with `q=0` is one the person refuses.

```ts
import { negotiateLanguage } from "@sgx4u/http-toolkit";

negotiateLanguage({ header: "en", supported: ["en-US", "fr"] });
// "en-US"

negotiateLanguage({ header: "en-GB", supported: ["en-US", "fr"] });
// undefined

negotiateLanguage({ header: "*, fr;q=0", supported: ["fr", "de"] });
// "de"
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

`isRetryableStatus` says whether a status is worth another try, and `getRateLimitReset` reads how long to wait, in milliseconds. It knows `Retry-After` and the reset headers of OpenAI, Groq, Anthropic and GitHub, and the longest wait wins. To retry a request, use it with `retry` of [`@sgx4u/async-toolkit`](../async/README.md).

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

One entry point, `@sgx4u/http-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The package has no dependencies. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
