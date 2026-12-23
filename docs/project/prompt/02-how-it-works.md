<div align="center">
<h1 align="center">⚙️ How @sgx4u/prompt-toolkit Works ⚙️</h1>

<h3 align="center">The message list, the providers, the budget and untrusted text, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Templates](#templates)
- [One message list](#messages)
- [Providers](#providers)
- [Token budgets](#budgets)
- [Untrusted text](#untrusted)
- [Reading a reply](#replies)
- [Errors](#errors)

<br />

<h2 id="templates">🧾 Templates</h2>

`formatPrompt` fills `{{name}}` placeholders as `interpolate` of the string package does, but a value that is absent, `undefined` or `null` is an error. A filled value is never read as a template. With a literal template TypeScript reports a missing or misspelled name.

```ts
import { formatPrompt } from "@sgx4u/prompt-toolkit";

formatPrompt({ template: "{{a}}", values: { a: "{{b}}" } });
// "{{b}}"
```

<br />

<h2 id="messages">💬 One message list</h2>

A message has a `role` of `system`, `user`, `assistant` or `tool`, and `content` that is a string or a list of parts. A part is text, an image, a file, a tool call, reasoning with its signature, or a provider part. An image or a file is a URL, or Base64 with its media type. A tool call has an `id`, a `name` and `arguments`, parsed or as JSON text. A tool result is a message of its own.

A provider part holds what only one provider knows, such as a redacted thinking block. `providerFields` holds extra fields, such as `cache_control`. The converter of that provider writes both back; another converter ignores extra fields and refuses a provider part. Anthropic and Gemini have no place for fields on a message, so the extra fields of a message are written on its last block or part.

```ts
import {
    createToolResultMessage,
    repairToolCalls,
} from "@sgx4u/prompt-toolkit";

createToolResultMessage({
    toolCall: { id: "c1", name: "add" },
    result: { sum: 3 },
});
// { role: "tool", toolCallId: "c1", name: "add", content: '{"sum":3}' }

repairToolCalls({
    messages: [
        {
            role: "assistant",
            content: [
                { type: "toolCall", id: "c1", name: "add", arguments: {} },
            ],
        },
    ],
});
// the call, then a result marked as an error
```

`normalizeMessages` merges neighbours of one role and drops empty messages. `checkMessages` lists what a provider would refuse.

<br />

<h2 id="providers">🔌 Providers</h2>

`toOpenAiMessages` writes Chat Completions messages, `toAnthropicMessages` the `system` and `messages` of the Messages API, and `toGeminiContents` the `systemInstruction` and `contents` of `generateContent`. `fromOpenAiMessages` and `fromAnthropicMessages` read two of them back. The shapes were checked against the providers' reference pages on 2026-12-23; each function links its page.

A part a provider has no place for throws: a file by URL for OpenAI, reasoning of another provider, an audio file for Anthropic. A Gemini tool call of the current turn needs the signature Gemini put on it, so a call another model made needs `thoughtSignature: "skip_thought_signature_validator"`.

<br />

<h2 id="budgets">📏 Token budgets</h2>

`countMessageTokens` counts with `estimateTokenCount` unless you pass a counter. An image or a file counts 1600 tokens unless you pass `countMediaTokens`, so pass it for long documents. `compactMessages` replaces old turns with the text of your `summarize` function and never cuts a result from its call.

```ts
import { allocateTokenBudget } from "@sgx4u/prompt-toolkit";

allocateTokenBudget({
    maxTokens: 1000,
    sections: {
        system: { tokens: 200, priority: 2 },
        history: { tokens: 5000 },
        documents: { tokens: 300, priority: 1 },
    },
});
// { system: 200, history: 500, documents: 300 }
```

<br />

<h2 id="untrusted">🛡️ Untrusted text</h2>

`wrapUntrustedText`, `formatDocuments` and `formatFewShotExamples` write `<` as `&lt;` wherever it could start a tag, so the text cannot close its own tag. `escapePromptDelimiters` also breaks code fences. This lowers the risk of prompt injection and does not remove it: limit what the model's tools can do.

<br />

<h2 id="replies">📤 Reading a reply</h2>

`parseTaggedOutput` returns tagged blocks of a whole reply, and `createTaggedOutputStream` splits a streamed one. `stripReasoningBlocks` removes thinking blocks. `parseCitations` finds markers such as `[1]` and the documents they name. `parseChoice` gives the lettered option a reply picked. A clear pick such as `B) Paris` or `The answer is B` stands when other options are named after it as explanation. The result is `undefined` when the choice is not clear, such as when the reply negates its pick, says `A or B` or goes on to pick another option.

<br />

<h2 id="errors">❗ Errors</h2>

An argument that would give a wrong result throws a `RangeError` that starts with the function name, such as a budget that is not a whole number or a tag name with a space. `compactMessages` rejects its promise the same way.

<br />

<p align="center">
    <a href="./01-what-it-is.md"><b>← Previous: What it is</b></a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
