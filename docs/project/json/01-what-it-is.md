<div align="center">
<h1 align="center">📝 What @sgx4u/json-toolkit Is 📝</h1>

<h3 align="center">Repairs and parses JSON from language models and streams, keeps types through it, and queries, patches and hashes it.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/json-toolkit` is a set of 25 functions for JSON: get it out of a model reply, read it while it streams, parse and write it without a throw, keep types through it, point into it, query it, patch it and hash it. It never changes what you give it, and it has no runtime dependencies.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Get the object a model meant, from a reply with prose, a code fence or small mistakes
- Check that value with a Zod, Valibot or ArkType schema
- Show a streamed object while it is still arriving
- Read JSON Lines from a stream, or the items of a very large array one at a time
- Show a user or a model where its JSON is wrong
- Turn any value, a cycle or an `Error` included, into data you can log
- Store a `Date`, a `Map` or a `BigInt` as text and read it back
- Pick values out of a document with a JSONPath query
- Parse and write JSON without a `try`
- Describe a change as a JSON Patch or Merge Patch, and apply one
- Give equal data one text and one hash, for a cache key

The [Functions section of the package README](../../../packages/json/README.md#functions) lists every function.

<br />

<h2 id="what-it-leaves-out">🚫 What it leaves out</h2>

Schema validation of its own, JSON Schema, JSON5 and YAML, the shortest possible patch, and the `match` and `search` functions of JSONPath.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
