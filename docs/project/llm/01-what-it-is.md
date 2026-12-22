<div align="center">
<h1 align="center">📝 What @sgx4u/llm-toolkit Is 📝</h1>

<h3 align="center">Turns a JSON Schema into the tool definition OpenAI, Anthropic, Gemini or MCP accepts, lists what was lost, and reads a Gemini retry delay.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/llm-toolkit` is a set of 3 functions for calling language models. Each provider accepts its own part of JSON Schema for a tool; `toToolSchema` and `toTool` write that part and tell you what was lost. `getGeminiRetryDelay` reads how long a Gemini error asks you to wait. It never changes what you give it, it never throws, and it has no dependency.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Turn one JSON Schema, or a Zod schema, into what OpenAI, Anthropic, Gemini or MCP accepts
- See every keyword that was removed or rewritten
- Build the whole tool definition with a name and a description
- Wait as long as a Gemini error asks

The [Functions section of the package README](../../../packages/llm/README.md#functions) lists every function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
