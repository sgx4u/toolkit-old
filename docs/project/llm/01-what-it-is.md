<div align="center">
<h1 align="center">📝 What @sgx4u/llm-toolkit Is 📝</h1>

<h3 align="center">Builds tool definitions for OpenAI, Anthropic, Gemini and MCP, and reads the plain and streamed replies and the errors of the model providers.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/llm-toolkit` is a set of 8 functions for calling language models. Each provider accepts its own part of JSON Schema for a tool; `toToolSchema` and `toTool` write that part and tell you what was lost. `readLlmResponse` reads a reply of any provider as one shape and `readLlmStream` and `collectLlmStream` do the same for a streamed one, `restoreToolArguments` cleans the arguments of an OpenAI tool call, `parseLlmError` says what an error means, and `getGeminiRetryDelay` reads how long Gemini asks you to wait. It never changes what you give it, only the two stream readers reject, and its one dependency is `@sgx4u/sse-toolkit`.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Turn one JSON Schema, or a Zod schema, into what OpenAI, Anthropic, Gemini or MCP accepts
- See every keyword that was removed or rewritten
- Build the whole tool definition with a name and a description
- Read text, tool calls and token counts from any provider with one piece of code
- Show a reply while it streams, and run each tool call when it is complete
- Get tool arguments your own schema accepts
- Decide from an error whether to wait, shorten the history or stop
- Wait as long as a Gemini error asks

The [Functions section of the package README](../../../packages/llm/README.md#functions) lists every function.

<br />

<h2 id="leaves-out">✂️ What it leaves out</h2>

It does not call a model, send a tool result back, or check a value against a schema.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
