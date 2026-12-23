<div align="center">
<h1 align="center">⚙️ @sgx4u/yaml-toolkit ⚙️</h1>

<h3 align="center">Reads YAML 1.2 exactly or refuses it with a line number, and writes YAML that 1.1 and 1.2 readers read the same.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/yaml-toolkit/v1/packages/yaml/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/yaml-toolkit` reads and writes YAML, for config files, CI workflows, Compose files, manifests, OpenAPI files and the front matter of documents. It has no dependencies.

**It does not read all of YAML.** A text is read exactly as YAML 1.2 reads it, or it is refused with a reason and a line number; see [what is refused](#refused). The one allowance is where a [closing mark may stand](#closing-mark). A tool that must read any YAML its users have needs a full library, such as `yaml`.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/yaml-toolkit       # pnpm
npm install @sgx4u/yaml-toolkit    # npm
yarn add @sgx4u/yaml-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import { formatYaml, parseYaml, parseYamlDocuments } from "@sgx4u/yaml-toolkit";

parseYaml("on: [push]\nretries: 3");
// { success: true, value: { on: ["push"], retries: 3 } }

parseYaml("a: 1\na: 2");
// { success: false, reason: 'the key "a" is repeated', line: 2 }

parseYamlDocuments("kind: Service\n---\nkind: Deployment");
// { success: true, value: [{ kind: "Service" }, { kind: "Deployment" }] }

formatYaml({ name: "app", on: ["push"], version: "3.10" });
// 'name: app\n"on":\n  - push\nversion: "3.10"\n'
```

The front matter of a Markdown file is YAML. `splitFrontMatter` of `@sgx4u/markdown-toolkit` returns it as text, and `parseYaml` reads that text.

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Read right or refused.** The result says which: `success` with the `value`, or a `reason` and a `line`. Nothing throws.
- **The core schema of YAML 1.2.** `true`, `false`, `null`, `~` and numbers have types. `yes`, `no`, `on`, `off` and dates stay text.
- **`<<` is off until you ask.** Merging maps with `<<` is a habit of YAML 1.1 that Docker Compose and GitLab files rely on. In YAML 1.2 `<<` is an ordinary key. Pass `hasMergeKeys: true` to merge.
- **Plain data.** An alias gives a copy of its anchor, and `__proto__` is an ordinary own key.
- **Writing is safe for old readers.** `formatYaml` quotes text that YAML 1.1 or 1.2 could take for a number, a boolean, `null`, a date or a mark.
- **No YAML is `undefined`.** `formatYaml` returns `undefined` for a value with no JSON form, such as a function, a `BigInt` or a cycle.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="refused">🚧 What is refused</h2>

Valid YAML that is refused:

- Keys written with `?`, keys that are lists or maps, and empty or `null` keys.
- A number or boolean key that is not in its plain form, such as `3.10:`; quote it.
- Tags outside the core schema, such as `!Ref`, `!reference`, `!!binary` and `!!set`.
- Directives other than `%YAML 1.2`.
- An indentation digit after `|` or `>` on a block that is the whole document.
- A whole number above `Number.MAX_SAFE_INTEGER` or below `Number.MIN_SAFE_INTEGER`, and a number too large for a float.
- A second document in `parseYaml`; `parseYamlDocuments` reads them.
- Nesting deeper than 500 levels, and aliases that expand to more than 1,000,000 values and characters.
- A control character or a lone surrogate written raw (the escape `"\uD800"` is read), and `U+007F` or a byte order mark outside quotes.

Template files, such as Helm charts with `{{ }}` outside quotes, are not YAML until they are rendered.

Of the public [YAML test suite](https://github.com/yaml/yaml-test-suite), 240 of the 279 valid cases that have an expected value are read with that value, and the other 39 are refused. The 94 invalid cases are all refused. The suite has 29 more valid cases whose values have no JSON form, and 2 of them are read.

<h3 id="closing-mark">A closing mark at its key's column</h3>

YAML 1.2 asks for every line inside `[]` or `{}` to be indented further than the key, or the `- `, that holds them. Here a line that starts with `]` or `}` may also stand at that column, because the meaning is clear and many files are written this way. The column is that of the key or `- ` that holds the outermost list or map. The mark may close an inner one, and more text may follow it. A mark further left is refused.

```text
a: [[1
], 2]
```

This text is read as `{ a: [[1], 2] }`.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/yaml-toolkit/v1/packages/yaml/FUNCTIONS.md) lists all 3 in one table; `pnpm functions` writes it and these lines.

- [`parseYaml`](https://github.com/sgx4u/toolkit/blob/release/yaml-toolkit/v1/packages/yaml/src/parse-yaml/parse-yaml.ts) — Reads YAML text as YAML 1.2 reads it, or says why it does not.
- [`parseYamlDocuments`](https://github.com/sgx4u/toolkit/blob/release/yaml-toolkit/v1/packages/yaml/src/parse-yaml-documents/parse-yaml-documents.ts) — Reads every document of a YAML text, such as a file of Kubernetes manifests.
- [`formatYaml`](https://github.com/sgx4u/toolkit/blob/release/yaml-toolkit/v1/packages/yaml/src/format-yaml/format-yaml.ts) — Writes a value as YAML that YAML 1.1 and 1.2 readers read back the same.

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
