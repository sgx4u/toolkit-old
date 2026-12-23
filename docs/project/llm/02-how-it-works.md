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

- [Your input is never changed](#contract)
- [Converting a schema](#converting)
- [What each provider gets](#providers)
- [Reading a reply](#replies)
- [Reading a streamed reply](#streams)
- [Reading an error](#errors)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed</h2>

No function changes a value you pass in. Only the two stream readers reject, when a reply cannot be read to its end; no other function throws. A function takes what its types say, and TypeScript tells you about a wrong call.

<br />

<h2 id="converting">🔁 Converting a schema</h2>

A keyword the provider does not read is removed, and a warning says where it was. What most of them asked for also goes into `description`. Some rules are only reported in the warning, such as which fields go with which variant of a union, `propertyNames` or a record's value schema.

The branches of `allOf` become one schema, and a local `$ref` among them is copied in. Of two limits the stricter one stays; other values that disagree are left out, with a warning.

OpenAI and Anthropic forbid extra properties in every object. So that this never forbids a listed one, a `$ref` beside `properties` is merged into them, an `anyOf` beside `properties` is left out and the properties of its branches are listed as optional ones, and an object described only by its `anyOf` branches keeps the `anyOf` alone.

A tool needs its object at the root, so a root that is a `$ref`, as some schema generators write it, first gets the schema it names copied in, for every provider. The keywords beside the `$ref` stay.

Merging, renaming and removing can move what a local `$ref` names. The schema is then copied in where the `$ref` was; a recursive one is removed, with a warning.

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

OpenAI strict mode needs every property to be required, so an optional property accepts `null` instead, and a root without a `type` is an object. `restoreToolArguments` takes those nulls out of the model's arguments, using your original schema. With a Standard JSON Schema, `io` picks the input or the output side.

The object `z.toJSONSchema()` returns is read as plain JSON Schema, so your edits to it are kept. A Zod mini schema writes no JSON Schema by itself: pass what `z.toJSONSchema()` returns for it.

<br />

<h2 id="providers">🏷️ What each provider gets</h2>

- **OpenAI:** closed objects with every property required, `$defs`, and warnings for the size limits and for a property or `items` with no type, such as `{}`. `openai` is the Responses API and `openai-chat` Chat Completions.
- **Anthropic:** closed objects, no recursive `$ref`, a smaller set of keywords, and warnings past 24 optional or 16 union properties.
- **Gemini:** `$defs`, `const` as `enum`, and a warning for a recursive `$ref`.
- **MCP:** the schema as it is.

`toTool` makes OpenAI and Anthropic tools strict. Pass `strict: false` to send your schema as it is, for a record with free keys or past Anthropic's per-request limit on strict tools.

The schema rules were read from each provider's documentation on 2026-12-14 and Anthropic's again on 2026-12-23, and the error shapes, reply shapes and stream events on 2026-12-23.

<br />

<h2 id="replies">📨 Reading a reply</h2>

`readLlmResponse` takes a whole reply and the name of the API it came from. The token counts mean the same for every provider: `inputTokens` includes the cached ones and `outputTokens` includes the reasoning ones.

```ts
import { readLlmResponse } from "@sgx4u/llm-toolkit";

readLlmResponse({
    provider: "gemini",
    response: {
        candidates: [
            { finishReason: "STOP", content: { parts: [{ text: "Hi" }] } },
        ],
        usageMetadata: { promptTokenCount: 4, candidatesTokenCount: 1 },
    },
})?.usage;
// {
//     inputTokens: 4,
//     cachedInputTokens: 0,
//     cacheWriteTokens: 0,
//     outputTokens: 1,
//     reasoningTokens: 0,
// }
```

To go on with a tool loop, send `turn` back with the results. It is the assistant turn as the provider wrote it:

- **Anthropic:** `{ role: "assistant", content: turn }`, thinking blocks and signatures included.
- **Gemini:** `{ role: "model", parts: turn }`, each `thoughtSignature` on its part.
- **Responses API:** the items of `turn`, added to `input`.
- **Chat Completions:** `turn` is the assistant message itself.

When the finish reason is `"length"`, a call may be cut off: do not run it. A last call with no arguments at all is marked not valid.

`toolCalls` lists what your app has to run or answer, also the computer, shell and patch calls of the Responses API and its MCP approval requests. A value that is not a reply of that API gives `undefined`.

<br />

<h2 id="streams">🌊 Reading a streamed reply</h2>

`readLlmStream` takes the response of a streaming request and gives the reply in parts: `text` and `reasoning` as they arrive, `toolCallDelta` pieces of a call's arguments, `toolCall` once the provider closes a call, then `usage` and `finish`, which carries `turn`. `collectLlmStream` waits for all of them and gives a reply in the shape `readLlmResponse` gives.

```ts
import { collectLlmStream } from "@sgx4u/llm-toolkit";

await collectLlmStream({
    provider: "gemini",
    source: [
        'data: {"candidates":[{"content":{"parts":[{"text":"Hi"}]},"finishReason":"STOP"}]}\n\n',
    ],
});
// {
//     text: "Hi",
//     reasoning: "",
//     toolCalls: [],
//     finishReason: "stop",
//     usage: undefined,
//     turn: [{ text: "Hi" }],
// }
```

Each provider ends a stream its own way: `[DONE]` for Chat Completions, `message_stop` for Anthropic, `response.completed` for the Responses API, and nothing for Gemini. A stream that ends with no marker and no finish reason was cut off, and the reader rejects with `isCutOff`. An error the provider sends in the stream rejects too: give the caught error itself to `parseLlmError`, which gives `undefined` for an error with no name it knows. Events the reader does not know are skipped.

A streamed `turn` is built from the pieces, so it can differ from the one of the same reply sent whole. Gemini text parts stay as they were split, and two Gemini thought parts in one chunk give reasoning with no blank line between them. `turn` is `undefined` when it cannot be built whole: an Anthropic delta of a kind not known, or a Chat Completions stream with a `content` list, `reasoning_details` or audio.

Anthropic can close a block with `incomplete: true`, which means it is discarded. Its tool call is not given and it is not in `turn`, and `collectLlmStream` leaves its text and reasoning out. Parts that `readLlmStream` already gave cannot be taken back.

Leaving the loop early cancels the request's body. A request that failed outright is not an event stream: the rejection carries the `response`, so read its body and give that to `parseLlmError`.

Ask Chat Completions for token counts with `stream_options: { include_usage: true }`, and Gemini for an event stream with `alt=sse`. Gemini's Vertex option that streams function call arguments in pieces is not read.

<br />

<h2 id="errors">🚧 Reading an error</h2>

`parseLlmError` takes the error an SDK throws, or the body of a failed request. Its `kind` says what to do: wait on `rateLimit`, stop on `quotaExceeded`, shorten the history on `contextTooLong`.

```ts
import { parseLlmError } from "@sgx4u/llm-toolkit";

parseLlmError({
    error: { code: 429, status: "RESOURCE_EXHAUSTED", message: "Slow down." },
})?.kind;
// "rateLimit"
```

A provider's code does not tell some cases, such as a prompt that is too long for Anthropic or Gemini, or one OpenAI request above the whole per-minute limit. The words of the message are read then, and a provider may change them. An error that has only a numeric HTTP status as its `code`, as some compatible servers send, is read by that status.

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/llm-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
