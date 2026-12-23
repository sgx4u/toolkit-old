---
id: brain
type: brain-entry
updated: 2026-12-22
---

<div align="center">
<h1 align="center">🧠 Brain 🧠</h1>

<h3 align="center">The agent guide: where everything is, what to read in which order, the rules, and the next task.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/AGENTS-16a34a?style=for-the-badge&labelColor=353535" alt="Agents" />
    <img src="https://img.shields.io/badge/ZOOM_IN-7c3aed?style=for-the-badge&labelColor=353535" alt="Zoom in" />
</p>
</div>

<br />

> [!NOTE]
> **How to use this file:** read at the start of every agent session. Rewrite **Modules** when a module is added, and nothing else by hand: **Next up** is generated.

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Reading order](#reading-order)
- [Next up](#next-up)
- [Where everything is](#where-everything-is)
- [Modules](#modules)
- [Rules](#rules)

<br />

<h2 id="reading-order">🔎 Reading order</h2>

Read in this order and stop as soon as you have enough. Never read the whole repo.

1. This file.
2. [`product.md`](./product.md) — what the toolkit is, the invariants, the main flows and the repo-wide decisions.
3. The README of the module you are working in: goal, code, rules, decisions and task table.
4. The task file, and only the files its `links` point at.
5. Only now open source files, and only those the task and the module README point at.
6. Words: [`../glossary.md`](../glossary.md) when a capitalised term is unclear.

Never load for a coding task: `../project/` (the human manual, which retells this), `cancelled` tasks, and superseded decisions unless a link points there.

<br />

<h2 id="next-up">🎯 Next up</h2>

<!-- BEGIN GENERATED next-up: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

`done 25 · todo 38 · cancelled 0 · ready 11`

| Task                                                                                                                  | Depends on | Status              |
| --------------------------------------------------------------------------------------------------------------------- | ---------- | ------------------- |
| [cache/T-001](./modules/cache/T-001-create-the-package.md): Create the cache package with its stores                  | —          | 🟢 ready · **next** |
| [error/T-001](./modules/error/T-001-create-the-package.md): Create the error package with normalizing and assertions  | —          | 🟢 ready            |
| [event/T-001](./modules/event/T-001-create-the-package.md): Create the event package with its emitter                 | —          | 🟢 ready            |
| [function/T-001](./modules/function/T-001-create-the-package.md): Create the function package with call control       | —          | 🟢 ready            |
| [geo/T-001](./modules/geo/T-001-create-the-package.md): Create the geo package with coordinates and distances         | —          | 🟢 ready            |
| [locale-data/T-001](./modules/locale-data/T-001-create-the-package.md): Create the locale-data package with countries | —          | 🟢 ready            |
| [money/T-001](./modules/money/T-001-create-the-package.md): Create the money package with values and arithmetic       | —          | 🟢 ready            |
| [prompt/T-001](./modules/prompt/T-001-create-the-package.md): Create the prompt package with templates                | —          | 🟢 ready            |
| [sse/T-001](./modules/sse/T-001-create-the-package.md): Create the sse package with its parser                        | —          | 🟢 ready            |
| [types/T-001](./modules/types/T-001-create-the-package.md): Create the types package with object types                | —          | 🟢 ready            |
| [url/T-001](./modules/url/T-001-create-the-package.md): Create the url package with reading and building              | —          | 🟢 ready            |

<!-- END GENERATED next-up -->

<br />

<h2 id="where-everything-is">🗺️ Where everything is</h2>

```text
brain/
├── README.md        this file
├── product.md       the product, invariants, main flows, repo-wide decisions and questions
└── modules/
    └── <module>/
        ├── README.md          goal, code, rules, decisions, open questions, generated task table
        ├── T-001-<slug>.md    one small task per file
        └── <sub-module>/      the same shape, nested
../project/          the human manual, as numbered chapters
../glossary.md       the project's words
```

```text
what the toolkit is, why a rule exists    product.md, and each module README's Decisions
what a module should do                   the module README's Goal
the work to do, its status                T-nnn files (the task file is the source of truth)
the next task, the task tables            generated from the task files, never written by hand
types, signatures                         the source and each function's JSDoc
the human story                           ../project/
```

<br />

<h2 id="modules">📦 Modules</h2>

In the order the next-task rule searches them. A module's own tasks come before its sub-modules, which its README lists in order. Each library under `packages/` is a top-level module. If the Owner names a module, search only that one.

1. [`array`](./modules/array/README.md) — the `@sgx4u/array-toolkit` package. Its manual is [`../project/array/README.md`](../project/array/README.md).
2. [`astronomy`](./modules/astronomy/README.md) — the `@sgx4u/astronomy-toolkit` package. Its manual is [`../project/astronomy/README.md`](../project/astronomy/README.md).
3. [`async`](./modules/async/README.md) — the `@sgx4u/async-toolkit` package. Its manual is [`../project/async/README.md`](../project/async/README.md).
4. [`boolean`](./modules/boolean/README.md) — the `@sgx4u/boolean-toolkit` package. Its manual is [`../project/boolean/README.md`](../project/boolean/README.md).
5. [`chunk`](./modules/chunk/README.md) — the `@sgx4u/chunk-toolkit` package. Its manual is [`../project/chunk/README.md`](../project/chunk/README.md).
6. [`codemap`](./modules/codemap/README.md) — the `@sgx4u/codemap-toolkit` package. Its manual is [`../project/codemap/README.md`](../project/codemap/README.md).
7. [`color`](./modules/color/README.md) — the `@sgx4u/color-toolkit` package. Its manual is [`../project/color/README.md`](../project/color/README.md).
8. [`contrast`](./modules/contrast/README.md) — the `@sgx4u/contrast-toolkit` package. Its manual is [`../project/contrast/README.md`](../project/contrast/README.md).
9. [`data-format`](./modules/data-format/README.md) — the `@sgx4u/data-format-toolkit` package. Its manual is [`../project/data-format/README.md`](../project/data-format/README.md).
10. [`date-time`](./modules/date-time/README.md) — the `@sgx4u/date-time-toolkit` package. Its manual is [`../project/date-time/README.md`](../project/date-time/README.md).
11. [`diff`](./modules/diff/README.md) — the `@sgx4u/diff-toolkit` package. Its manual is [`../project/diff/README.md`](../project/diff/README.md).
12. [`email`](./modules/email/README.md) — the `@sgx4u/email-toolkit` package. Its manual is [`../project/email/README.md`](../project/email/README.md).
13. [`emoji`](./modules/emoji/README.md) — the `@sgx4u/emoji-toolkit` package. Its manual is [`../project/emoji/README.md`](../project/emoji/README.md).
14. [`encoding`](./modules/encoding/README.md) — the `@sgx4u/encoding-toolkit` package. Its manual is [`../project/encoding/README.md`](../project/encoding/README.md).
15. [`git`](./modules/git/README.md) — the `@sgx4u/git-toolkit` package. Its manual is [`../project/git/README.md`](../project/git/README.md).
16. [`glob`](./modules/glob/README.md) — the `@sgx4u/glob-toolkit` package. Its manual is [`../project/glob/README.md`](../project/glob/README.md).
17. [`holiday`](./modules/holiday/README.md) — the `@sgx4u/holiday-toolkit` package. Its manual is [`../project/holiday/README.md`](../project/holiday/README.md).
18. [`html`](./modules/html/README.md) — the `@sgx4u/html-toolkit` package. Its manual is [`../project/html/README.md`](../project/html/README.md).
19. [`http`](./modules/http/README.md) — the `@sgx4u/http-toolkit` package. Its manual is [`../project/http/README.md`](../project/http/README.md).
20. [`india`](./modules/india/README.md) — the `@sgx4u/india-toolkit` package. Its manual is [`../project/india/README.md`](../project/india/README.md).
21. [`json`](./modules/json/README.md) — the `@sgx4u/json-toolkit` package. Its manual is [`../project/json/README.md`](../project/json/README.md).
22. [`language`](./modules/language/README.md) — the `@sgx4u/language-toolkit` package. Its manual is [`../project/language/README.md`](../project/language/README.md).
23. [`llm`](./modules/llm/README.md) — the `@sgx4u/llm-toolkit` package. Its manual is [`../project/llm/README.md`](../project/llm/README.md).
24. [`markdown`](./modules/markdown/README.md) — the `@sgx4u/markdown-toolkit` package. Its manual is [`../project/markdown/README.md`](../project/markdown/README.md).
25. [`number`](./modules/number/README.md) — the `@sgx4u/number-toolkit` package. Its manual is [`../project/number/README.md`](../project/number/README.md).
26. [`object`](./modules/object/README.md) — the `@sgx4u/object-toolkit` package. Its manual is [`../project/object/README.md`](../project/object/README.md).
27. [`password`](./modules/password/README.md) — the `@sgx4u/password-toolkit` package. Its manual is [`../project/password/README.md`](../project/password/README.md).
28. [`phone`](./modules/phone/README.md) — the `@sgx4u/phone-toolkit` package. Its manual is [`../project/phone/README.md`](../project/phone/README.md).
29. [`random`](./modules/random/README.md) — the `@sgx4u/random-toolkit` package. Its manual is [`../project/random/README.md`](../project/random/README.md).
30. [`redact`](./modules/redact/README.md) — the `@sgx4u/redact-toolkit` package. Its manual is [`../project/redact/README.md`](../project/redact/README.md).
31. [`search`](./modules/search/README.md) — the `@sgx4u/search-toolkit` package. Its manual is [`../project/search/README.md`](../project/search/README.md).
32. [`shell`](./modules/shell/README.md) — the `@sgx4u/shell-toolkit` package. Its manual is [`../project/shell/README.md`](../project/shell/README.md).
33. [`statistics`](./modules/statistics/README.md) — the `@sgx4u/statistics-toolkit` package. Its manual is [`../project/statistics/README.md`](../project/statistics/README.md).
34. [`string`](./modules/string/README.md) — the `@sgx4u/string-toolkit` package. Its manual is [`../project/string/README.md`](../project/string/README.md).
35. [`token`](./modules/token/README.md) — the `@sgx4u/token-toolkit` package. Its manual is [`../project/token/README.md`](../project/token/README.md).
36. [`tree`](./modules/tree/README.md) — the `@sgx4u/tree-toolkit` package. Its manual is [`../project/tree/README.md`](../project/tree/README.md).
37. [`unicode`](./modules/unicode/README.md) — the `@sgx4u/unicode-toolkit` package. Its manual is [`../project/unicode/README.md`](../project/unicode/README.md).
38. [`validate`](./modules/validate/README.md) — the `@sgx4u/validate-toolkit` package. Its manual is [`../project/validate/README.md`](../project/validate/README.md).
39. [`verification`](./modules/verification/README.md) — what "verified" means for a package, and the scripts that check it.
40. [`cache`](./modules/cache/README.md) — planned: the `@sgx4u/cache-toolkit` package, not built.
41. [`crypto`](./modules/crypto/README.md) — the `@sgx4u/crypto-toolkit` package. Its manual is [`../project/crypto/README.md`](../project/crypto/README.md).
42. [`embedding`](./modules/embedding/README.md) — the `@sgx4u/embedding-toolkit` package. Its manual is [`../project/embedding/README.md`](../project/embedding/README.md).
43. [`zip`](./modules/zip/README.md) — the `@sgx4u/zip-toolkit` package. Its manual is [`../project/zip/README.md`](../project/zip/README.md).
44. [`id`](./modules/id/README.md) — the `@sgx4u/id-toolkit` package. Its manual is [`../project/id/README.md`](../project/id/README.md).
45. [`india`](./modules/india/README.md) — the `@sgx4u/india-toolkit` package. Its manual is [`../project/india/README.md`](../project/india/README.md).
46. [`json`](./modules/json/README.md) — the `@sgx4u/json-toolkit` package. Its manual is [`../project/json/README.md`](../project/json/README.md).
47. [`language`](./modules/language/README.md) — the `@sgx4u/language-toolkit` package. Its manual is [`../project/language/README.md`](../project/language/README.md).
48. [`llm`](./modules/llm/README.md) — the `@sgx4u/llm-toolkit` package. Its manual is [`../project/llm/README.md`](../project/llm/README.md).
49. [`markdown`](./modules/markdown/README.md) — the `@sgx4u/markdown-toolkit` package. Its manual is [`../project/markdown/README.md`](../project/markdown/README.md).
50. [`number`](./modules/number/README.md) — the `@sgx4u/number-toolkit` package. Its manual is [`../project/number/README.md`](../project/number/README.md).
51. [`object`](./modules/object/README.md) — the `@sgx4u/object-toolkit` package. Its manual is [`../project/object/README.md`](../project/object/README.md).
52. [`password`](./modules/password/README.md) — the `@sgx4u/password-toolkit` package. Its manual is [`../project/password/README.md`](../project/password/README.md).
53. [`phone`](./modules/phone/README.md) — the `@sgx4u/phone-toolkit` package. Its manual is [`../project/phone/README.md`](../project/phone/README.md).
54. [`random`](./modules/random/README.md) — the `@sgx4u/random-toolkit` package. Its manual is [`../project/random/README.md`](../project/random/README.md).
55. [`redact`](./modules/redact/README.md) — the `@sgx4u/redact-toolkit` package. Its manual is [`../project/redact/README.md`](../project/redact/README.md).
56. [`search`](./modules/search/README.md) — the `@sgx4u/search-toolkit` package. Its manual is [`../project/search/README.md`](../project/search/README.md).
57. [`shell`](./modules/shell/README.md) — the `@sgx4u/shell-toolkit` package. Its manual is [`../project/shell/README.md`](../project/shell/README.md).
58. [`statistics`](./modules/statistics/README.md) — the `@sgx4u/statistics-toolkit` package. Its manual is [`../project/statistics/README.md`](../project/statistics/README.md).
59. [`string`](./modules/string/README.md) — the `@sgx4u/string-toolkit` package. Its manual is [`../project/string/README.md`](../project/string/README.md).
60. [`token`](./modules/token/README.md) — the `@sgx4u/token-toolkit` package. Its manual is [`../project/token/README.md`](../project/token/README.md).
61. [`tree`](./modules/tree/README.md) — the `@sgx4u/tree-toolkit` package. Its manual is [`../project/tree/README.md`](../project/tree/README.md).
62. [`unicode`](./modules/unicode/README.md) — the `@sgx4u/unicode-toolkit` package. Its manual is [`../project/unicode/README.md`](../project/unicode/README.md).
63. [`validate`](./modules/validate/README.md) — the `@sgx4u/validate-toolkit` package. Its manual is [`../project/validate/README.md`](../project/validate/README.md).
64. [`verification`](./modules/verification/README.md) — what "verified" means for a package, and the scripts that check it.
65. [`cache`](./modules/cache/README.md) — planned: the `@sgx4u/cache-toolkit` package, not built.
66. [`crypto`](./modules/crypto/README.md) — the `@sgx4u/crypto-toolkit` package. Its manual is [`../project/crypto/README.md`](../project/crypto/README.md).
67. [`embedding`](./modules/embedding/README.md) — planned: the `@sgx4u/embedding-toolkit` package, not built.
68. [`error`](./modules/error/README.md) — planned: the `@sgx4u/error-toolkit` package, not built.
69. [`event`](./modules/event/README.md) — planned: the `@sgx4u/event-toolkit` package, not built.
70. [`function`](./modules/function/README.md) — planned: the `@sgx4u/function-toolkit` package, not built.
71. [`geo`](./modules/geo/README.md) — planned: the `@sgx4u/geo-toolkit` package, not built.
72. [`id`](./modules/id/README.md) — planned: the `@sgx4u/id-toolkit` package, not built.
73. [`locale-data`](./modules/locale-data/README.md) — planned: the `@sgx4u/locale-data-toolkit` package, not built.
74. [`money`](./modules/money/README.md) — planned: the `@sgx4u/money-toolkit` package, not built.
75. [`prompt`](./modules/prompt/README.md) — planned: the `@sgx4u/prompt-toolkit` package, not built.
76. [`sse`](./modules/sse/README.md) — planned: the `@sgx4u/sse-toolkit` package, not built.
77. [`types`](./modules/types/README.md) — planned: the `@sgx4u/types-toolkit` package, not built.
78. [`url`](./modules/url/README.md) — planned: the `@sgx4u/url-toolkit` package, not built.
79. [`india`](./modules/india/README.md) — the `@sgx4u/india-toolkit` package. Its manual is [`../project/india/README.md`](../project/india/README.md).
80. [`json`](./modules/json/README.md) — the `@sgx4u/json-toolkit` package. Its manual is [`../project/json/README.md`](../project/json/README.md).
81. [`language`](./modules/language/README.md) — the `@sgx4u/language-toolkit` package. Its manual is [`../project/language/README.md`](../project/language/README.md).
82. [`llm`](./modules/llm/README.md) — the `@sgx4u/llm-toolkit` package. Its manual is [`../project/llm/README.md`](../project/llm/README.md).
83. [`markdown`](./modules/markdown/README.md) — the `@sgx4u/markdown-toolkit` package. Its manual is [`../project/markdown/README.md`](../project/markdown/README.md).
84. [`number`](./modules/number/README.md) — the `@sgx4u/number-toolkit` package. Its manual is [`../project/number/README.md`](../project/number/README.md).
85. [`object`](./modules/object/README.md) — the `@sgx4u/object-toolkit` package. Its manual is [`../project/object/README.md`](../project/object/README.md).
86. [`password`](./modules/password/README.md) — the `@sgx4u/password-toolkit` package. Its manual is [`../project/password/README.md`](../project/password/README.md).
87. [`phone`](./modules/phone/README.md) — the `@sgx4u/phone-toolkit` package. Its manual is [`../project/phone/README.md`](../project/phone/README.md).
88. [`random`](./modules/random/README.md) — the `@sgx4u/random-toolkit` package. Its manual is [`../project/random/README.md`](../project/random/README.md).
89. [`redact`](./modules/redact/README.md) — the `@sgx4u/redact-toolkit` package. Its manual is [`../project/redact/README.md`](../project/redact/README.md).
90. [`search`](./modules/search/README.md) — the `@sgx4u/search-toolkit` package. Its manual is [`../project/search/README.md`](../project/search/README.md).
91. [`shell`](./modules/shell/README.md) — the `@sgx4u/shell-toolkit` package. Its manual is [`../project/shell/README.md`](../project/shell/README.md).
92. [`statistics`](./modules/statistics/README.md) — the `@sgx4u/statistics-toolkit` package. Its manual is [`../project/statistics/README.md`](../project/statistics/README.md).
93. [`string`](./modules/string/README.md) — the `@sgx4u/string-toolkit` package. Its manual is [`../project/string/README.md`](../project/string/README.md).
94. [`token`](./modules/token/README.md) — the `@sgx4u/token-toolkit` package. Its manual is [`../project/token/README.md`](../project/token/README.md).
95. [`tree`](./modules/tree/README.md) — the `@sgx4u/tree-toolkit` package. Its manual is [`../project/tree/README.md`](../project/tree/README.md).
96. [`unicode`](./modules/unicode/README.md) — the `@sgx4u/unicode-toolkit` package. Its manual is [`../project/unicode/README.md`](../project/unicode/README.md).
97. [`validate`](./modules/validate/README.md) — the `@sgx4u/validate-toolkit` package. Its manual is [`../project/validate/README.md`](../project/validate/README.md).
98. [`verification`](./modules/verification/README.md) — what "verified" means for a package, and the scripts that check it.
99. [`cache`](./modules/cache/README.md) — planned: the `@sgx4u/cache-toolkit` package, not built.
100. [`crypto`](./modules/crypto/README.md) — the `@sgx4u/crypto-toolkit` package. Its manual is [`../project/crypto/README.md`](../project/crypto/README.md).
101. [`embedding`](./modules/embedding/README.md) — the `@sgx4u/embedding-toolkit` package. Its manual is [`../project/embedding/README.md`](../project/embedding/README.md).
102. [`error`](./modules/error/README.md) — planned: the `@sgx4u/error-toolkit` package, not built.
103. [`event`](./modules/event/README.md) — planned: the `@sgx4u/event-toolkit` package, not built.
104. [`function`](./modules/function/README.md) — planned: the `@sgx4u/function-toolkit` package, not built.
105. [`geo`](./modules/geo/README.md) — planned: the `@sgx4u/geo-toolkit` package, not built.
106. [`id`](./modules/id/README.md) — planned: the `@sgx4u/id-toolkit` package, not built.
107. [`locale-data`](./modules/locale-data/README.md) — planned: the `@sgx4u/locale-data-toolkit` package, not built.
108. [`money`](./modules/money/README.md) — planned: the `@sgx4u/money-toolkit` package, not built.
109. [`prompt`](./modules/prompt/README.md) — planned: the `@sgx4u/prompt-toolkit` package, not built.
110. [`sse`](./modules/sse/README.md) — planned: the `@sgx4u/sse-toolkit` package, not built.
111. [`types`](./modules/types/README.md) — planned: the `@sgx4u/types-toolkit` package, not built.
112. [`url`](./modules/url/README.md) — planned: the `@sgx4u/url-toolkit` package, not built.

A new package joins this list when its module is added. A planned package has a module and tasks but no code and no manual; when its first task is done, it moves up into the list of packages. A module whose decision is still `proposed` is shown as ready, but its tasks wait until the Owner accepts it.

<br />

<h2 id="rules">📏 Rules</h2>

The workflow around these rules is in [`AGENTS.md`](../../AGENTS.md). How each file is written is in the [Guide](../GUIDE.md).

<h3 id="statuses">🚦 Statuses</h3>

- **Tasks:** `todo`, `done` or `cancelled`, and nothing else on `develop`. A task is set to `done` inside its own pull request, so it turns `done` exactly when that pull request merges. In progress and in review are not written anywhere: a `task/<module>-T-nnn` branch with no pull request means in progress, and an open pull request means in review. Only the Owner cancels a task.
- **Checklists:** tick a done item as `- [✔]` (U+2714), and leave an open one as `- [ ]`. Never write `- [x]` or `- [X]`.
- **Decisions:** `proposed` → `accepted`, or `superseded` when a newer decision replaces it, or `cancelled` when the Owner drops it. An accepted decision is never rewritten; a new decision supersedes it.
- **Open questions:** open until the Owner answers, then answered, with the answer recorded.

<h3 id="next-task-rule">🎯 The next-task rule</h3>

The next task is the lowest-numbered `todo` task whose `depends_on` tasks are all `done` on `develop`, skipping any task with an open pull request or a `task/<module>-T-nnn` branch. A `cancelled` dependency is not `done`: the work it stood for was never built, so the waiting task stays off the list until the Owner removes that entry from its `depends_on` or cancels it too.

- Search modules in the order listed under [Modules](#modules). Inside a module, its own tasks go first by number, then its sub-modules in the order its README lists them.
- If the Owner names a module, search only that module and its sub-modules. If the Owner names a task, take it only if it is ready.
- Nothing ready? Stop and report what blocks each `todo` task.
- The **Next up** list shows the result, but check open pull requests and branches yourself: the list reads files on `develop`, not work in flight.

<h3 id="ids-and-branches">🏷️ Ids and branches</h3>

- Ids are scoped to their module path: task `array/T-001`, decision `array/D-002`, question `array/Q-001`. Numbers count per module and are never reused.
- Repo-wide decisions, questions and invariants live in [`product.md`](./product.md) with bare ids: `D-001`, `Q-001`, `I-1`.
- Inside its own module a file may write the short id; anywhere else write the full id.
- A task's branch is `task/<module path with - for />-T-nnn`, such as `task/array-T-001`.

<h3 id="who-decides">⚖️ Who decides</h3>

Only the Owner accepts a decision; an agent never accepts one on its own, and "do this task" is not acceptance. A decision the Owner already agreed to in the conversation is written `accepted`, with the date and a short quote of the Owner's words on its status line; only a choice the Owner has not agreed to is written `proposed`. An `accepted` decision is final: build on it without asking again. An agent may write an open question with a safe default; only the Owner answers it or cancels a decision.

<h3 id="generated-blocks">🤖 Generated blocks</h3>

The **Next up** list and every module's task table sit between `BEGIN GENERATED` and `END GENERATED` markers and are written by `pnpm tasks` from the task files; `pnpm check` fails when one is stale. Never edit one by hand, and never keep a board by hand.

<h3 id="public-safe">🛡️ Public-safe docs</h3>

`docs/` and the root `AGENTS.md`, `CLAUDE.md` and `GEMINI.md` are committed in every repo, public ones included, so no doc may hold a secret or anything sensitive. Check every changed line against the [list in the Guide](../GUIDE.md#public-safe-docs) before every commit that touches docs.
