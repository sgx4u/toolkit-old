<div align="center">
<h1 align="center">📝 What @sgx4u/object-toolkit Is 📝</h1>

<h3 align="center">Reads, writes, merges, compares and reshapes plain objects by key or by path, without changing them.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/object-toolkit` is a set of 50 functions for plain objects: choose and reshape their keys, work with nested data by path, and compare, copy, diff and clean values. It never changes what you give it, apart from `freezeDeep` freezing it, and it never throws. It has no dependencies.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Keep or drop keys, rename them, and change their case with your own function
- Change every nested value, or drop entries at any depth
- Merge objects and fill in defaults
- Read, write and remove a nested value by its path, without changing the original
- Flatten nested data to path keys, and build it back
- Hide tokens and passwords before logging
- Compare two values, list what changed, and apply or undo the changes
- Check an object against a rule saved as plain data
- Deep-copy or deep-freeze a value
- Remove prototype keys from parsed, untrusted data

The [Functions section of the package README](../../../packages/object/README.md#functions) lists every function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
