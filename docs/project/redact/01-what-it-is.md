<div align="center">
<h1 align="center">🕶️ What @sgx4u/redact-toolkit Is 🕶️</h1>

<h3 align="center">Masks and redacts personal data and secrets in text, objects and URLs, and puts redacted values back.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/redact-toolkit` is a set of 12 functions that hide private values in text, for a screen, a log or a prompt. It never changes what you give it, it never throws, and it builds on three toolkit packages: `string`, `validate` and `phone`.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Show the last four digits of a card
- Show an address as `j***@example.com`
- Mask any text, by the characters a reader sees
- Clean a log line or a prompt of API keys and private keys
- Send a model `[EMAIL_1]` instead of an address, and put the address back in its reply
- Log a request or an error object without its passwords and cookies
- Print a database URL without its password
- Keep visitor statistics by network, not by full IP address

It leaves out names and street addresses in free text, encryption, hashing and format checks, which are the job of `@sgx4u/validate-toolkit`.

The [Functions section of the package README](../../../packages/redact/README.md#functions) lists every function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
