<div align="center">
<h1 align="center">⚙️ How @sgx4u/codemap-toolkit Works ⚙️</h1>

<h3 align="center">Facts, notes, checks and the map.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [The loop](#loop)
- [Facts and notes](#facts)
- [Checking](#checking)
- [Asking](#asking)
- [The map](#map)

<br />

<h2 id="loop">🔁 The loop</h2>

```sh
pnpm exec codemap init --write-scripts   # once
pnpm codemap                             # after every change
pnpm codemap:ci                          # in CI
```

<br />

<h2 id="facts">📋 Facts and notes</h2>

Facts are written by the tool, one JSON file per source file: names, kinds, types and hashes, never code. Notes are YAML that people or agents write. Each note records the hashes of the code it was written for, so a changed function makes its note stale until someone reads it again and runs `codemap ack`. Each note also records a hash of its own words: `ack --all-edited` leaves a note alone when its code changed and its words did not.

The code is read one package at a time, so the memory the tool needs follows the largest package, not the size of the repository.

<br />

<h2 id="checking">🚦 Checking</h2>

`codemap check` reports drift, missing, stale, orphaned and renamed notes, notes that contain code or run too long, an old map, and files that import each other (a warning). `codemap docs-check` does the same kind of job for a docs folder. Both exit `0` when all is well, `1` when they found something and `2` when they were called wrongly or could not read a file.

<br />

<h2 id="asking">🔍 Asking</h2>

```sh
pnpm exec codemap show "src/price.ts#withTax"    # one node, what it uses, what uses it
pnpm exec codemap impact "src/price.ts#withTax"  # everything that depends on it
```

Both follow calls, JSX tags, getters and setters, decorators and imports, from one package to another too, built or not. A function passed on as a value, as in `items.map(format)`, is not followed.

<br />

<h2 id="map">🗺️ The map</h2>

`codemap build` writes `graph.json` and a single `index.html`. Open the page from disk; it needs no server and makes no network request.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
