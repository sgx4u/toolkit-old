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
    <img src="https://img.shields.io/badge/PLANNED-6b7280?style=for-the-badge&labelColor=353535" alt="Planned" />
</p>
</div>

<br />

> [!NOTE]
> **Planned, not built.** `packages/prompt` does not exist. This page is the plan for `@sgx4u/prompt-toolkit`: what it must do, its 29 planned exports, its rules and the tasks that build it. A name or a signature may change while a task builds it; the Goal may not, without the Owner.

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Goal](#goal)
- [Planned exports](#planned-exports)
- [Code](#code)
- [Rules](#rules)
- [Decisions](#decisions)
- [Open questions](#open-questions)
- [Tasks](#tasks)
- [Zoom](#zoom)

<br />

<h2 id="goal">🎯 Goal</h2>

Callers build prompts from typed templates, share a token budget between sections, convert one message list to each provider's shape, and wrap untrusted text so it is harder to take for instructions.

1. `formatPrompt` fills `{{name}}` placeholders, throws on a missing value, and never reads a filled value as a template.
2. `createPromptTemplate` infers the variable names from the template string, so a missing or misspelled variable is a compile error.
3. `allocateTokenBudget` gives each section its share by priority, and drops or cuts the lowest priority first.
4. `toOpenAiMessages`, `toAnthropicMessages` and `toGeminiContents` convert one neutral message list, moving the system text to where each provider wants it and merging turns the provider would refuse.
5. `wrapUntrustedText` puts text inside a tag whose closing form cannot appear in the text, and `formatDocuments` does the same for a list of sources.
6. `parseTaggedOutput` returns the content of `<name>…</name>` blocks in a model's answer, including an unclosed last block.

**Out of scope:** calling a model, provider SDKs, prompt caching; fitting a text or a chat history to a token limit, which is the [`chunk`](../chunk/README.md) package's; counting tokens, which is [`token`](../token/README.md)'s; repairing JSON, which is [`json`](../json/README.md)'s; tool schemas, which are [`llm`](../llm/README.md)'s; hidden characters, which are [`unicode`](../unicode/README.md)'s; redaction, which is [`redact`](../redact/README.md)'s.
**Done when:** every task below is `done`, the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="planned-exports">🧰 Planned exports</h2>

29 exports. A function that takes one value takes it directly; one that takes several takes one flat object. The task that builds an export decides its exact signature.

- An export that only copies a built-in, or that another package has by then, is left out ([array/D-002](../array/README.md#d-002), [product D-003](../../product.md#d-003)).
- An export covers the general use case, and an argument that would give a wrong result is a clear error ([product D-004](../../product.md#d-004) and [D-005](../../product.md#d-005)).

<h3 id="templates-and-formatting">🔹 Templates and formatting</h3>

Built by [T-001](./T-001-create-the-package.md).

| Export                  | What it does                                               |
| ----------------------- | ---------------------------------------------------------- |
| `formatPrompt`          | Fills the placeholders of a template with values.          |
| `createPromptTemplate`  | A typed template with `format`, `partial` and `variables`. |
| `getTemplateVariables`  | Lists the placeholder names of a template.                 |
| `joinPromptSections`    | Joins titled sections and skips empty ones.                |
| `formatKeyValues`       | Writes an object as compact `key: value` lines.            |
| `formatFewShotExamples` | Writes input and output examples in one consistent shape.  |
| `formatChoices`         | Writes labelled options, such as `A`, `B`, `C`.            |

<h3 id="messages">🔹 Messages</h3>

Built by [T-002](./T-002-messages.md).

| Export                    | What it does                                                                                     |
| ------------------------- | ------------------------------------------------------------------------------------------------ |
| `createSystemMessage`     | Creates a system message.                                                                        |
| `createUserMessage`       | Creates a user message from text or parts.                                                       |
| `createAssistantMessage`  | Creates an assistant message.                                                                    |
| `createToolResultMessage` | Creates the message that answers a tool call.                                                    |
| `normalizeMessages`       | Merges neighbouring messages of one role and drops empty ones.                                   |
| `checkMessages`           | Lists what a provider would refuse: a bad first role, a tool result with no call, an empty turn. |
| `toOpenAiMessages`        | Converts the list to the OpenAI chat shape.                                                      |
| `toAnthropicMessages`     | Converts the list to the Anthropic shape, with the system text apart.                            |
| `toGeminiContents`        | Converts the list to the Gemini shape, with the system instruction apart.                        |
| `fromOpenAiMessages`      | Reads the OpenAI chat shape into the neutral list.                                               |

<h3 id="token-budget">🔹 Token budget</h3>

Built by [T-003](./T-003-token-budget.md).

| Export                | What it does                                                                     |
| --------------------- | -------------------------------------------------------------------------------- |
| `countMessageTokens`  | Estimates the tokens of a message list, or uses a counter the caller passes.     |
| `compactMessages`     | Replaces the oldest turns with a summary from the caller's `summarize` function. |
| `allocateTokenBudget` | Divides a token budget between sections by priority and limits.                  |
| `fitsTokenBudget`     | True when text or messages fit a token count.                                    |

<h3 id="untrusted-text-and-output">🔹 Untrusted text and output</h3>

Built by [T-004](./T-004-untrusted-text-and-output.md).

| Export                   | What it does                                                    |
| ------------------------ | --------------------------------------------------------------- |
| `wrapUntrustedText`      | Wraps text in a tag it cannot close from inside.                |
| `formatDocuments`        | Writes sources as numbered document blocks with their metadata. |
| `escapePromptDelimiters` | Makes tag-like and fence-like sequences in text harmless.       |
| `createBoundary`         | Returns a random tag name for one prompt.                       |
| `formatJsonInstructions` | Writes the sentence that asks for JSON matching a schema.       |
| `parseTaggedOutput`      | Returns the content of named tags in a model's answer.          |
| `parseChoice`            | Returns which labelled option an answer picked, or `undefined`. |
| `stripReasoningBlocks`   | Removes thinking blocks from an answer before it is shown.      |

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/prompt/    not created yet; prompt/T-001 creates it with `pnpm exec turbo gen package`
```

One entry point, `@sgx4u/prompt-toolkit`, with tree-shakeable named exports that take their options on each call. A large data set is a file of its own in `src/data/`, imported only by the functions that need it.

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- The package never calls a model or the network. A summary or an exact token count comes from a function the caller passes.
- A filled value is never parsed as a template, so user text cannot add placeholders.
- Wrapping untrusted text lowers the risk of prompt injection and does not remove it; the JSDoc of every function of that area says so.
- The default token count is `estimateTokenCount` of the [`token`](../token/README.md) package.
- Check each provider's current message format while writing its converter, and link the page in the JSDoc.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ prompt/D-001 · The package builds text and message lists; it never calls a model</h3>

<img src="https://img.shields.io/badge/STATUS_-_PROPOSED-6b7280?style=for-the-badge&labelColor=353535" alt="Status: proposed" /> proposed 2026-12-23, waiting for the Owner

**Context.** Prompt tools tend to grow into frameworks with model clients, chains and tokenizers. The toolkit has the pieces around a model call and needs only the part that builds the input.

**Decision.** The package makes strings and one neutral message list, and converts that list to provider shapes. Token counts use the estimate of the `token` package unless the caller passes a counter.

**Options.**

- **Build inputs only, estimate tokens** — preferred: small, with no provider dependency.
- **An exact tokenizer by default** — every caller would carry its vocabulary.
- **Model clients and chains** — that is a framework, and the provider SDKs exist.

**Consequences.**

- Budget functions take a `safetyMargin`, because an estimate can be low.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- 🟠 **Q-001 — Does the neutral message type cover images and files in the first version?** Raised 2026-12-23. Default applied: no; text, tool calls and tool results first, and image and file parts are a later task.
- 🟠 **Q-002 — Do the provider message shapes belong in the [`llm`](../llm/README.md) package, which has the provider tool shapes?** Raised 2026-12-23. Default applied: they stay in this plan until the Owner chooses.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                       | Depends on   | Status   |
| ------------------------------------------------------------------------------------------ | ------------ | -------- |
| [prompt/T-001](./T-001-create-the-package.md): Create the prompt package with templates    | —            | 🟢 ready |
| [prompt/T-002](./T-002-messages.md): Add messages and provider shapes                      | prompt/T-001 | ⬜ todo  |
| [prompt/T-003](./T-003-token-budget.md): Add token budgets                                 | prompt/T-001 | ⬜ todo  |
| [prompt/T-004](./T-004-untrusted-text-and-output.md): Add untrusted text and tagged output | prompt/T-001 | ⬜ todo  |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: none yet; prompt/T-001 writes `docs/project/prompt/`
