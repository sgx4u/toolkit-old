<div align="center">
<h1 align="center">⚙️ How @sgx4u/data-format-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [What is written reads back](#round-trip)
- [Values are text](#values)
- [Importing a file a person wrote](#import-a-file)
- [Changing a file and keeping it](#update)
- [Subtitles](#subtitles)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="round-trip">🔁 What is written reads back</h2>

A reader and its writer follow the same quoting rules, so a field with a comma, a quote or a line break survives.

```ts
import { formatCsv, parseCsv } from "@sgx4u/data-format-toolkit";

const text = formatCsv({ rows: [["a", "x,y"]] });
// 'a,"x,y"\r\n'

parseCsv(text);
// [["a", "x,y"]]
```

<br />

<h2 id="values">🔤 Values are text</h2>

A reader does not guess types. The times of a subtitle cue are the one thing read as numbers, in milliseconds. `"3000"` stays text, and you decide what is a number. A bare logfmt key has no value, so it is `true`.

```ts
import { parseDotenv, parseLogfmt } from "@sgx4u/data-format-toolkit";

parseDotenv("PORT=3000\n");
// { PORT: "3000" }

parseLogfmt('level=info msg="user saved" ok');
// { level: "info", msg: "user saved", ok: true }
```

<br />

<h2 id="import-a-file">📥 Importing a file a person wrote</h2>

Guess the delimiter, show what is wrong, then convert the cells. An id such as `007` stays text.

```ts
import {
    castCsvValues,
    detectDelimiter,
    findCsvProblems,
    parseCsv,
} from "@sgx4u/data-format-toolkit";

const text = "id;age\n007;36\n";
const delimiter = detectDelimiter(text);
// ";"

findCsvProblems({ text, delimiter });
// []

castCsvValues(parseCsv({ text, delimiter, header: true }));
// [{ id: "007", age: 36 }]
```

A number loses the zeros at the end of its fraction, so `1.10` gives `1.1`. Read a column of versions or product codes as text:

```ts
castCsvValues({
    records: [{ price: "5.00", version: "1.10" }],
    columns: { version: "text" },
});
// [{ price: 5, version: "1.10" }]
```

For a file too large for memory, `createCsvParseStream` gives the same rows one at a time. A chunk may end anywhere, even inside a quoted field. Only the row being read is held, so a quote that is never closed holds the rest of the file.

<br />

<h2 id="update">✏️ Changing a file and keeping it</h2>

`updateDotenv` changes the lines it has to and leaves comments, order and `export` alone. A value of `undefined` removes the key.

```ts
import { updateDotenv } from "@sgx4u/data-format-toolkit";

updateDotenv({ text: "# api\nPORT=3000\n", values: { PORT: "80" } });
// "# api\nPORT=80\n"
```

It makes every change or none. When it cannot write one, such as a key with a space, it returns `undefined`, so check the result before you save it.

<br />

<h2 id="subtitles">🎬 Subtitles</h2>

`parseSubtitles` removes tags such as `<i>`, turns `<br>` into a line break and decodes references such as `&#39;`, so writing the cues back gives plain text.

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/data-format-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The package has no dependencies. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
