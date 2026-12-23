---
id: llm
type: module
code: [packages/llm/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ LLM ⚙️</h1>

<h3 align="center">Builds tool definitions for OpenAI, Anthropic, Gemini and MCP, and reads the plain and streamed replies and the errors of the model providers.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **8 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/llm`](../../../project/llm/README.md).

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

Callers describe one tool once, send it to any provider, see what the provider could not take, and read the reply, plain or streamed, or the error the same way for each.

1. `toToolSchema` converts a JSON Schema, or a Standard JSON Schema object, to what `openai`, `openai-chat`, `anthropic`, `gemini` or `mcp` accepts, and returns the schema with a list of warnings.
2. A keyword the provider does not read is removed; most of its rules are written into `description`, and some are only reported in the warnings. `allOf` is merged without losing properties. Where a provider forbids extra properties, the ones a `$ref` or an `anyOf` brings are listed, or the object is left to the `anyOf` branches. A local `$ref` whose target the conversion moves or removes gets the schema copied in, or is removed with a warning when it is recursive.
3. `toTool` returns the provider's tool definition around that schema, strict for OpenAI and Anthropic unless `strict` is `false`.
4. `getGeminiRetryDelay` reads the retry delay of a Gemini error, and gives `undefined` for a daily quota.
5. `parseLlmError` reads an error of OpenAI, Anthropic or Gemini as a kind, and says whether a retry may work.
6. `readLlmResponse` reads a whole reply as text, reasoning, tool calls, finish reason and usage, and the assistant turn in the provider's own shape to send back.
7. `restoreToolArguments` removes the nulls that the OpenAI conversion made possible.
8. `readLlmStream` gives a streamed reply in parts, with each tool call once its arguments are complete, and `collectLlmStream` collects it into the shape `readLlmResponse` gives. An error in the stream and a cut-off stream reject; an unknown event is skipped; leaving early cancels the source.
9. Nothing mutates its input, and only the stream readers reject. A recursive schema never loops.
10. One entry point, `@sgx4u/llm-toolkit`, with tree-shakeable named exports and `@sgx4u/sse-toolkit` as its one dependency.

**Out of scope:** calling a model; reading or writing server-sent events, which the [`sse`](../sse/README.md) package does; reconnecting a model stream, which would pay for the reply again; validating a value against a schema; turning a library schema into JSON Schema, which the library's Standard JSON Schema does; retrying, which is the [`async`](../async/README.md) package's.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/llm/package.json      name @sgx4u/llm-toolkit, one export ".", scripts
packages/llm/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/llm/src/data/         the schema rules and error names of each provider, with their sources and the date checked
packages/llm/src/types/        the provider and warning types
packages/llm/src/utils/        code two functions use: finding an error body, the daily quota check, writing a schema as text, reading a JSON Pointer, rewriting `$anchor` references, reading objects and text from JSON
packages/llm/src/input-sweep.test.ts     the input sweep: every export called with awkward values on frozen input
packages/llm/src/hostile-input.test.ts   every export finishes a 100,000 character input in time
packages/llm/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/llm/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, no function throws, and no function mutates its input. The stream readers are the exception to "throws": they reject for a reply that cannot be read to its end ([Q-001](#open-questions)).
- A value in a shape that is not known gives `undefined`; a name that is not known falls back to the HTTP status or to `"other"`.
- A provider rule lives in `data/provider-rules.data.ts` and an error name in `data/error-kinds.data.ts`, read from the provider's documentation, with its address and the date checked. Do not add a rule from memory.
- A schema is copied through JSON before it is changed, so a cycle gives a warning and the caller's object stays as it is. The walk stops 500 deep.
- Every provider rule has a test.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions). [D-003](../../product.md#d-003) says why this work is a package of its own.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ✅ **Q-001 — May the stream readers reject?** Raised 2026-12-23. The other functions never throw, but a stream that reports an error or is cut off has no whole reply to give, and a part or `undefined` would be easy to miss. Answered by the Owner on 2026-12-23, on the recommendation to keep it: "Update the docs with the recommendations that you gave". Applied: `readLlmStream` and `collectLlmStream` reject, and `parseLlmError` reads the error a provider reported.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                            | Depends on | Status  |
| --------------------------------------------------------------- | ---------- | ------- |
| [llm/T-001](./T-001-model-streams.md): Add model stream readers | sse/T-001  | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/llm`](../../../project/llm/README.md) that describe this module
