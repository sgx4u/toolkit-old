<div align="center">
<h1 align="center">⚙️ How @sgx4u/id-toolkit Works ⚙️</h1>

<h3 align="center">The rules the functions follow, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Where the random bytes come from](#random)
- [Order by time](#order)
- [Snowflake ids](#snowflake)
- [Codes people type](#codes)
- [Numbers that hide their order](#numbers)
- [Wrong input](#wrong-input)

<br />

<h2 id="random">🎲 Where the random bytes come from</h2>

Random bytes come from `crypto.getRandomValues`. A runtime without it gets an error, not a weaker id. A character is picked by drawing again when a byte falls outside the alphabet, so none comes up more often.

A test passes its own source, and a clock where the id holds a time.

```ts
import { createUlid } from "@sgx4u/id-toolkit";

createUlid({
    now: () => 1469918176385,
    random: (byteLength) => new Uint8Array(byteLength),
});
// "01ARYZ6S410000000000000000"
```

<br />

<h2 id="order">⏱️ Order by time</h2>

`createUuidV7` and `createUlid` start with the milliseconds, so ids of different milliseconds sort by time. Within one millisecond they are in random order. A batch insert or a list paged by the last id needs a factory, whose ids always increase. The order holds for the ids of one function, not across functions, processes or servers.

```ts
import { createUuidV7Factory, getUuidTimestamp } from "@sgx4u/id-toolkit";

const createId = createUuidV7Factory();
const first = createId();
const second = createId();
// first < second

getUuidTimestamp("017f22e2-79b0-7cc3-98c4-dc0c0c07398f")?.toISOString();
// "2022-02-22T19:22:22.000Z"
```

A UUID factory adds a random step, so the next id is not the last one plus one. A ULID factory adds one, as its specification says, so do not use its ids as secrets.

<br />

<h2 id="snowflake">❄️ Snowflake ids</h2>

A snowflake id counts from an `epoch` that each service picks. Discord uses 1420070400000 and X 1288834974657. A wrong one gives a wrong date without any sign, so it is always passed in.

```ts
import { parseSnowflake } from "@sgx4u/id-toolkit";

parseSnowflake({ id: "175928847299117063", epoch: 1420070400000 });
// { timestamp: 2016-04-30T11:18:25.796Z, workerId: 32, sequence: 7 }
```

<br />

<h2 id="codes">🔤 Codes people type</h2>

`createReadableCode` leaves out `I`, `L`, `O` and `U`. `parseReadableCode` reads `O` as `0` and `I` or `L` as `1`, in any case, with or without hyphens and spaces. With a check character, a mistyped code is refused before any database query.

```ts
import { parseReadableCode } from "@sgx4u/id-toolkit";

parseReadableCode({ text: "7kq4 m9x8", hasCheckCharacter: true });
// "7KQ4M9X8"
```

<br />

<h2 id="numbers">🔢 Numbers that hide their order</h2>

`encodeNumericId` turns the key of a row into a short text, and the texts of 1234 and 1235 look unrelated. The count is not visible at a glance, but the row is not protected: anyone with this package can turn a text of the default alphabet back into its number. A private shuffled `alphabet` keeps that from people who only know the library. It is still not encryption, so check who may see the row.

```ts
import { decodeNumericId, encodeNumericId } from "@sgx4u/id-toolkit";

encodeNumericId({ id: 1234 });
// "fcNKNl"

decodeNumericId({ text: "4Uxmki" });
// 1235
```

<br />

<h2 id="wrong-input">❓ Wrong input</h2>

An argument that would give a wrong result, such as a length of 0, throws a `RangeError` that names the function and the argument. A reader of text gives `undefined` for text it cannot read. No function changes what you give it.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
