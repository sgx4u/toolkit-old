---
id: prompt
type: module
code: [packages/prompt/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">💬 Prompt 💬</h1>

<h3 align="center">Builds prompts and message lists for language models, and reads tagged answers.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **24 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/prompt`](../../../project/prompt/README.md).

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Goal](#goal)
- [Code](#code)
- [Rules](#rules)
- [Decisions](#decisions)
- [Open questions](#open-questions)
- [Tasks](#tasks)
- [Zoom](#zoom)

<br />

<h2 id="goal">🎯 Goal</h2>

Callers build prompts from typed templates, share a token budget between sections, convert one message list to each provider's shape, and wrap untrusted text so it is harder to take for instructions.

1. `formatPrompt` fills `{{name}}` placeholders, throws on a missing value, and never reads a filled value as a template. With a literal template, a missing or misspelled variable is a compile error. `getTemplateVariables`, `formatFewShotExamples` and `formatChoices` go with it.
2. `toOpenAiMessages`, `toAnthropicMessages` and `toGeminiContents` convert one neutral message list, moving the system text to where each provider wants it and merging turns the provider would refuse. `fromOpenAiMessages` and `fromAnthropicMessages` read it back with nothing lost.
3. `createToolResultMessage`, `normalizeMessages`, `checkMessages` and `repairToolCalls` keep a chat one a provider accepts.
4. `countMessageTokens` estimates a chat, `compactMessages` replaces old turns with a summary, and `allocateTokenBudget` gives each section its share by priority, cutting or dropping the lowest first.
5. `wrapUntrustedText` puts text inside a tag whose closing form cannot appear in the text, `formatDocuments` does the same for a list of sources, and `escapePromptDelimiters` escapes text that is in no tag.
6. `parseTaggedOutput` returns the content of `<name>…</name>` blocks in a model's answer, including an unclosed last block; `createTaggedOutputStream` does it while the answer streams, and `stripReasoningBlocks`, `parseCitations` and `parseChoice` read the rest.

**Out of scope:** calling a model, provider SDKs, prompt caching; fitting a text or a chat history to a token limit, which is the [`chunk`](../chunk/README.md) package's; counting tokens, which is [`token`](../token/README.md)'s; repairing JSON, which is [`json`](../json/README.md)'s; tool schemas, which are [`llm`](../llm/README.md)'s; hidden characters, which are [`unicode`](../unicode/README.md)'s; redaction, which is [`redact`](../redact/README.md)'s; template objects, section joining, `key: value` writing, message creators for system, user and assistant, a budget check of one comparison, random tag names, JSON instruction sentences, clearing old tool results, reading Gemini's shape and detecting injection.
**Done when:** every task below is `done`, the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/prompt/src/
    <name>/     one folder per export
    types/      the neutral message types
    utils/      escaping, tag scanning, message and reading helpers
```

One entry point, `@sgx4u/prompt-toolkit`, with tree-shakeable named exports that take their options on each call. It depends on the `string`, `token` and `encoding` packages.

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- The package never calls a model or the network. A summary or an exact token count comes from a function the caller passes.
- A filled value is never parsed as a template, so user text cannot add placeholders.
- Wrapping untrusted text lowers the risk of prompt injection and does not remove it; the JSDoc of every function of that area says so.
- The default token count is `estimateTokenCount` of the [`token`](../token/README.md) package.
- A converter or reader that cannot hold a part throws a clear error; it never drops content.
- Check each provider's current message format while writing its converter, and link the page in the JSDoc.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ prompt/D-001 · The package builds text and message lists; it never calls a model</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-23, accepted by the Owner: "What you would recommend will be the best decision"

**Context.** Prompt tools tend to grow into frameworks with model clients, chains and tokenizers. The toolkit has the pieces around a model call and needs only the part that builds the input.

**Decision.** The package makes strings and one neutral message list, and converts that list to provider shapes. Token counts use the estimate of the `token` package unless the caller passes a counter.

**Options.**

- **Build inputs only, estimate tokens** — chosen: small, with no provider dependency.
- **An exact tokenizer by default** — rejected: every caller would carry its vocabulary.
- **Model clients and chains** — rejected: that is a framework, and the provider SDKs exist.

**Consequences.**

- Budget functions take a `safetyMargin`, because an estimate can be low.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ✅ **Q-001 — Which parts does the neutral message type cover in the first version?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Applied: text, image and file parts (a URL, or Base64 with a media type), tool calls (`id`, `name`, `arguments` parsed or as JSON text), tool results, reasoning with its signature, and a provider part for what only one provider knows, so a round trip loses nothing.
- ✅ **Q-002 — Do the provider message shapes belong in the [`llm`](../llm/README.md) package, which has the provider tool shapes?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Applied: they are in this package, whose subject is the message list; its tool calls have the field names `llm` uses.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                       | Depends on   | Status  |
| ------------------------------------------------------------------------------------------ | ------------ | ------- |
| [prompt/T-001](./T-001-create-the-package.md): Create the prompt package with templates    | —            | ✅ done |
| [prompt/T-002](./T-002-messages.md): Add messages and provider shapes                      | prompt/T-001 | ✅ done |
| [prompt/T-003](./T-003-token-budget.md): Add token budgets                                 | prompt/T-001 | ✅ done |
| [prompt/T-004](./T-004-untrusted-text-and-output.md): Add untrusted text and tagged output | prompt/T-001 | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: [project/prompt](../../../project/prompt/README.md)
