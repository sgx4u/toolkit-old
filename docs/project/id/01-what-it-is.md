<div align="center">
<h1 align="center">🪪 What @sgx4u/id-toolkit Is 🪪</h1>

<h3 align="center">Creates and reads ids: UUIDs, ULIDs, nano ids, snowflakes, prefixed ids and readable codes, from the secure random source.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/id-toolkit` creates the ids an application hands out and reads back what they hold. Random parts come from the secure random source. Its one dependency is `@sgx4u/encoding-toolkit`.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Make database keys that sort by creation time: version 7 UUIDs, ULIDs, ObjectIds or snowflake ids
- Make the same UUID from the same name, so an import does not add a row twice
- Make short random ids for addresses, and tokens for password reset links
- Make gift card, voucher and booking codes, and read back what a person types
- Say what an id is for, as in `user_…`
- Show an auto-increment number as a short text that does not show the count at a glance

<br />

<h2 id="leaves-out">🚫 What it leaves out</h2>

- A random version 4 UUID, which `crypto.randomUUID()` gives.
- Checking an id, which is [`@sgx4u/validate-toolkit`](../validate/README.md).
- A separate short id: `createNanoId` with one of `ID_ALPHABETS` is it, and `createReadableCode` is the form for people.
- The version number of a UUID and the all-zero UUID: the first is one character of the text, the second a literal.
- A check for a prefixed id: `parsePrefixedId` with a `prefix` answers it.
- A counter for invoice numbers. A counter in memory restarts with the process; keep one in the database.
- Hashing and signing, and ids a server hands out.

The [Functions section of the package README](../../../packages/id/README.md#functions) lists every function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
