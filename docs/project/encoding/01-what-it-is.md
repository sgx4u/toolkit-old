<div align="center">
<h1 align="center">🔐 What @sgx4u/encoding-toolkit Is 🔐</h1>

<h3 align="center">Encodes and decodes Base64, URL-safe Base64, Base32, hex and Punycode, for text and bytes.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/encoding-toolkit` is a set of 13 functions that write text or bytes in another alphabet and read them back. It never changes what you give it, it never throws, and it has no dependencies.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Write any text as Base64 and read it back
- Turn a file, a key or a hash into Base64 or hex, and back into bytes
- Read the secret of an authenticator app, which is Base32
- Write a value that is safe in a URL
- Write and read hex
- Turn `bücher.example` into the name DNS uses, and back

It does not encrypt or hash, it does not read files or streams, and it has no Base58 or Base62. Percent-encoding is what `encodeURIComponent` does.

The [Functions section of the package README](../../../packages/encoding/README.md#functions) lists every function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
