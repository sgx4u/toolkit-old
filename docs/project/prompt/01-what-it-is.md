<div align="center">
<h1 align="center">💬 What @sgx4u/prompt-toolkit Is 💬</h1>

<h3 align="center">Builds prompts and message lists for language models, converts them between providers, and reads tagged answers.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/prompt-toolkit` is a set of 24 functions for what goes into a model and what comes back. It builds strings and one neutral message list, converts that list to and from the providers' shapes, and reads tags, choices and citations in a reply. It never calls a model or the network.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Fill a template, and be told when a value is missing
- Keep one chat and send it to OpenAI, Anthropic or Gemini
- Repair a saved chat that has a tool call with no result
- Shorten a long chat with a summary, or share a token budget between sections
- Put a web page or an email into a prompt so it cannot close its tag
- Hide thinking blocks while a reply streams, and link its citations

<br />

<h2 id="what-it-leaves-out">🚫 What it leaves out</h2>

- Calling a model, provider SDKs and prompt caching.
- Cutting a text or a history to a limit, which the [chunk manual](../chunk/README.md) covers, and counting tokens, the [token manual](../token/README.md).
- Repairing JSON ([json](../json/README.md)), tool schemas ([llm](../llm/README.md)), hidden characters ([unicode](../unicode/README.md)) and redaction ([redact](../redact/README.md)).
- A template object with partial values: `formatPrompt` already checks the names of a literal template, and a spread does the rest.
- Joining titled sections and writing `key: value` lines, which are a few array methods.
- Message creator functions for system, user and assistant: a typed object literal does the same.
- A `fitsTokenBudget` check, which is one comparison with `countMessageTokens`.
- Random tag names, since wrapped text cannot close its tag, and a sentence asking for JSON, since providers have structured output.
- Reading Gemini's shape back, and detecting prompt injection by phrases.

The [Functions section of the package README](../../../packages/prompt/README.md#functions) lists every function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
