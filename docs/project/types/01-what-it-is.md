<div align="center">
<h1 align="center">🧬 What @sgx4u/types-toolkit Is 🧬</h1>

<h3 align="center">Utility types for objects, unions, JSON, arrays, strings and paths, with no runtime code.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/types-toolkit` is 42 types that TypeScript projects write again and again. It holds no code that runs, so it adds nothing to a bundle, and it has no dependencies.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Make some properties optional, required or non-null, or make all of them optional or read-only at every level
- Keep a discriminated union intact while you drop or pick keys
- Say that one of two options is needed, or that two go together
- Type a path such as `"users[0].name"` and the value at it
- Keep a user id and an order id apart, though both are text
- Type a value after a JSON round trip, or a database row with its keys in camel case

It has no type that is one short expression, such as `T | null`, no type guard or schema that runs, and no type for one framework.

The [list of types in the package README](../../../packages/types/README.md#functions) has them all.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
