<div align="center">
<h1 align="center">⚙️ @sgx4u/llm-toolkit ⚙️</h1>

<h3 align="center">Builds tool definitions for OpenAI, Anthropic, Gemini and MCP, and reads the plain and streamed replies and the errors of the model providers.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/llm-toolkit/v1/packages/llm/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/llm-toolkit` is 8 functions for calling language models: convert a JSON Schema, or a Standard JSON Schema such as a Zod schema, to what OpenAI, Anthropic, Gemini or MCP accepts; build the tool definition around it; read a reply of any provider, streamed or not, as one shape; take the added nulls out of tool arguments; and read what an error means. Every function is a named export of one entry point, so a bundler keeps only the ones you import. Its one dependency is [`@sgx4u/sse-toolkit`](https://github.com/sgx4u/toolkit/tree/develop/packages/sse), which reads the event streams.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/llm-toolkit       # pnpm
npm install @sgx4u/llm-toolkit    # npm
yarn add @sgx4u/llm-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    collectLlmStream,
    getGeminiRetryDelay,
    parseLlmError,
    readLlmResponse,
    readLlmStream,
    restoreToolArguments,
    toTool,
    toToolSchema,
} from "@sgx4u/llm-toolkit";

toToolSchema({ schema: { type: "string", minLength: 2 }, provider: "gemini" })
    .schema;
// { type: "string", description: "Minimum length: 2." }

toTool({
    name: "get_weather",
    description: "Weather for a city.",
    schema: {
        type: "object",
        properties: { city: { type: "string" } },
        required: ["city"],
    },
    provider: "anthropic",
}).tool;
// {
//     name: "get_weather",
//     description: "Weather for a city.",
//     input_schema: {
//         type: "object",
//         properties: { city: { type: "string" } },
//         required: ["city"],
//         additionalProperties: false,
//     },
//     strict: true,
// }

getGeminiRetryDelay({
    error: {
        details: [
            {
                "@type": "type.googleapis.com/google.rpc.RetryInfo",
                retryDelay: "14s",
            },
        ],
    },
});
// 14000

readLlmResponse({
    provider: "openai-chat",
    response: {
        choices: [{ finish_reason: "stop", message: { content: "Hi" } }],
    },
});
// {
//     text: "Hi",
//     reasoning: "",
//     toolCalls: [],
//     finishReason: "stop",
//     usage: undefined,
//     turn: { content: "Hi" },
// }

// A streamed reply: `response` is what fetch gave for the request.
const response = new Response(
    'data: {"choices":[{"delta":{"content":"Hi"},"finish_reason":"stop"}]}\n\n',
    { headers: { "content-type": "text/event-stream" } },
);
for await (const part of readLlmStream({
    source: response,
    provider: "openai-chat",
})) {
    part;
    // { type: "text", text: "Hi" }, then
    // { type: "finish", finishReason: "stop", turn: { role: "assistant", content: "Hi" } }
}

// Or wait for the whole reply, in the shape `readLlmResponse` gives.
await collectLlmStream({
    source: [
        'data: {"choices":[{"delta":{"content":"Hi"},"finish_reason":"stop"}]}\n\n',
    ],
    provider: "openai-chat",
});
// {
//     text: "Hi",
//     reasoning: "",
//     toolCalls: [],
//     finishReason: "stop",
//     usage: undefined,
//     turn: { role: "assistant", content: "Hi" },
// }

restoreToolArguments({
    schema: {
        type: "object",
        properties: { city: { type: "string" }, unit: { type: "string" } },
        required: ["city"],
    },
    arguments: { city: "Pune", unit: null },
});
// { city: "Pune" }

parseLlmError({
    type: "error",
    error: { type: "overloaded_error", message: "Overloaded" },
})?.isRetryable;
// true
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated.** No function changes its input. A schema that cannot be read gives `undefined` with a warning.
- **A tool loop sends the turn back.** `turn` of a reply is the assistant turn in the provider's own shape, with Anthropic's thinking signatures, Gemini's `thoughtSignature` and the reasoning items of the Responses API. Do not run or send back a call of a reply that ended with `"length"`.
- **Only a stream rejects.** `readLlmStream` and `collectLlmStream` reject when the reply reports an error, is cut off or cannot be fetched, so part of a reply is never taken for the whole one. No other function throws.
- **An unknown shape is not guessed.** `readLlmResponse` and `parseLlmError` give `undefined` for a value that is not in a shape they know.
- **Providers.** `"openai"` is the OpenAI Responses API and `"openai-chat"` Chat Completions, which most OpenAI-compatible servers take.
- **Strict OpenAI tools.** An optional property accepts `null`, so the original schema may refuse the arguments; `restoreToolArguments` fixes that.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.
- **`allOf` is merged.** Its branches become one schema, a local `$ref` among them copied in. Of two limits the stricter one stays. Anthropic keeps a plain `allOf` it accepts when a merge would lose a value.
- **Closed objects stay usable.** OpenAI and Anthropic forbid extra properties, so a `$ref` or `anyOf` beside `properties` is folded into them, and a union of objects stays a bare `anyOf`.
- **A root `$ref` is copied in.** A schema whose root only names a definition becomes that object, for every provider, since a tool needs an object at the root.
- **A `$ref` follows its target.** When the conversion moves or removes what a local `$ref` names, that schema is copied in; a recursive one is removed, with a warning.
- **Records stay empty on strict tools.** OpenAI and Anthropic allow only listed properties, so for a map such as `z.record(z.string(), z.number())` the model can send only `{}`. Use a list of `key` and `value` objects, or `strict: false`.
- **Strict can be turned off.** `toTool` takes `strict: false` for OpenAI and Anthropic. Anthropic limits strict tools per request; the JSDoc of `toTool` lists the limits.
- **Every change is listed.** Each warning names the path, the keyword and what happened. Most removed rules are also written into `description`, so the model still reads them. Some, such as which fields go with which variant of a union, `propertyNames` or a record's value schema, are only reported in `warnings`.
- **Provider rules are dated.** The schema rules were read from each provider's documentation on 2026-12-14 and Anthropic's again on 2026-12-23, the error and reply shapes on 2026-12-23, and the stream events on 2026-12-23. A provider may change them.
- **A warning is not a rejection.** A root that is not an object, a limit passed or a tool name the provider refuses is reported, and the result is still returned.
- **Argument shape.** `parseLlmError` and `getGeminiRetryDelay` take the error itself. The others take one flat object.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/llm-toolkit/v1/packages/llm/FUNCTIONS.md) lists all 8 in one table; `pnpm functions` writes it and these lines.

<h3 id="tools">Tools</h3>

Describe a tool to a model.

- [`toToolSchema`](https://github.com/sgx4u/toolkit/blob/release/llm-toolkit/v1/packages/llm/src/to-tool-schema/to-tool-schema.ts) — Converts a JSON Schema into one the provider accepts, and lists what changed.
- [`toTool`](https://github.com/sgx4u/toolkit/blob/release/llm-toolkit/v1/packages/llm/src/to-tool/to-tool.ts) — Builds the tool definition a provider takes around a converted schema.

<h3 id="replies">Replies</h3>

Read what a model answers.

- [`readLlmResponse`](https://github.com/sgx4u/toolkit/blob/release/llm-toolkit/v1/packages/llm/src/read-llm-response/read-llm-response.ts) — Reads the text, reasoning, tool calls, finish reason and token usage out of a reply of OpenAI, Anthropic or Gemini.
- [`readLlmStream`](https://github.com/sgx4u/toolkit/blob/release/llm-toolkit/v1/packages/llm/src/read-llm-stream/read-llm-stream.ts) — Reads the streamed reply of OpenAI, Anthropic or Gemini one part at a time: text, reasoning, tool calls, token usage and the finish reason.
- [`collectLlmStream`](https://github.com/sgx4u/toolkit/blob/release/llm-toolkit/v1/packages/llm/src/collect-llm-stream/collect-llm-stream.ts) — Reads a whole streamed reply of OpenAI, Anthropic or Gemini into the same shape as a reply that is not streamed.
- [`restoreToolArguments`](https://github.com/sgx4u/toolkit/blob/release/llm-toolkit/v1/packages/llm/src/restore-tool-arguments/restore-tool-arguments.ts) — Removes the nulls that a strict OpenAI tool schema made the model send, so the arguments match the original schema.

<h3 id="errors">Errors</h3>

Read what a provider says when it refuses a call.

- [`parseLlmError`](https://github.com/sgx4u/toolkit/blob/release/llm-toolkit/v1/packages/llm/src/parse-llm-error/parse-llm-error.ts) — Reads the error of OpenAI, Anthropic or Gemini as one shape that says what to do about it.
- [`getGeminiRetryDelay`](https://github.com/sgx4u/toolkit/blob/release/llm-toolkit/v1/packages/llm/src/get-gemini-retry-delay/get-gemini-retry-delay.ts) — Reads how long a Gemini error asks to wait, in milliseconds.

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
