<div align="center">
<h1 align="center">⚙️ How @sgx4u/llm-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [Converting a schema](#converting)
- [What each provider gets](#providers)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws. A function takes what its types say, and TypeScript tells you about a wrong call.

<br />

<h2 id="converting">🔁 Converting a schema</h2>

A keyword the provider does not read is removed. What it asked for goes into `description`, and a warning says where it was.

```ts
import { toToolSchema } from "@sgx4u/llm-toolkit";

toToolSchema({
    schema: { type: "object", properties: { city: { type: "string" } } },
    provider: "openai",
}).schema;
// {
//     type: "object",
//     properties: { city: { type: ["string", "null"] } },
//     additionalProperties: false,
//     required: ["city"],
// }
```

OpenAI strict mode needs every property to be required, so an optional property accepts `null` instead. With a Standard JSON Schema, `io` picks the input or the output side.

<br />

<h2 id="providers">🏷️ What each provider gets</h2>

- **OpenAI:** closed objects with every property required, `$defs`, and warnings for the size limits.
- **Anthropic:** closed objects, no recursive `$ref`, a smaller set of keywords, and warnings past 24 optional or 16 union properties.
- **Gemini:** `$defs`, `const` as `enum`, and a warning for a recursive `$ref`.
- **MCP:** the schema as it is.

The rules were read from each provider's documentation on 2026-12-14.

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/llm-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
