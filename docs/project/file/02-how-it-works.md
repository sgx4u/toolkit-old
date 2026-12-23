<div align="center">
<h1 align="center">⚙️ How @sgx4u/file-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [What a file is](#type)
- [The size of a picture](#size)
- [Accept lists](#accept)
- [Names](#names)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

The readers take a `Uint8Array`. A Node `Buffer` is one, and a browser file gives one with `new Uint8Array(await file.slice(0, 65_536).arrayBuffer())`. A file that is cut, empty, broken or of another format gives `undefined`.

<br />

<h2 id="type">🔎 What a file is</h2>

`detectFileType` reads the [signature](../../glossary.md#file-words), so a renamed file is still what it is. Office, OpenDocument and EPUB files are ZIP files, told apart by the names inside, macro files such as `.docm` included. When the names do not say which, the answer is `application/zip`. The old `.doc`, `.xls`, `.ppt` and `.msg` files are told apart by their directory. Give the whole file for all of these. Text, CSV and SVG have no signature.

```ts
import { detectFileType } from "@sgx4u/file-toolkit";

detectFileType(new TextEncoder().encode("%PDF-1.7"));
// { mimeType: "application/pdf", extension: "pdf" }

detectFileType(new TextEncoder().encode("name,age")); // undefined
```

A signature does not make a file safe. Let the program that opens it check it.

<br />

<h2 id="size">📐 The size of a picture</h2>

`getImageDimensions` gives the size as the picture is shown. A phone often stores a portrait photo on its side; the sides are then swapped, and `orientation` is the [EXIF orientation](../../glossary.md#file-words). It is not read from WebP, where browsers ignore it. The size is near the start of most files, but a camera can write a lot of data before it, so give 64 kB or more. An AVIF, HEIC or TIFF file can keep it near the end.

```ts
import { getImageDimensions } from "@sgx4u/file-toolkit";

const svg = '<svg width="2in" viewBox="0 0 24 12"/>';

getImageDimensions(new TextEncoder().encode(svg));
// { width: 192, height: 96, orientation: 1 }
```

<br />

<h2 id="accept">✅ Accept lists</h2>

A browser applies `accept` in its file dialog, not to a dropped file. `matchesFileAccept` reads the same list. Other common names of a type count as that type, so a ZIP file sent as `application/x-zip-compressed` fits `application/zip`. A `.csv` file sent as `application/vnd.ms-excel` fits `text/csv`. A type that is empty or `application/octet-stream` is unknown, so the extension of the name says what it is.

```ts
import { matchesFileAccept } from "@sgx4u/file-toolkit";

matchesFileAccept({ name: "Scan.PDF", accept: "image/*,.pdf" }); // true
matchesFileAccept({ name: "notes.md", accept: "text/markdown" }); // true
matchesFileAccept({ name: "a.exe", accept: "image/*" }); // false
```

The name and the type come from the sender. Check the content with `detectFileType`.

<br />

<h2 id="names">✂️ Names</h2>

`splitFileName` cuts before the last dot, as `getUniqueName` of the string package does, so `stem + extension` is the name again.

```ts
import { splitFileName } from "@sgx4u/file-toolkit";

splitFileName("archive.tar.gz"); // { stem: "archive.tar", extension: ".gz" }
splitFileName(".env"); // { stem: ".env", extension: "" }
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/file-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. Its one dependency is `@sgx4u/http-toolkit`, for the table of media types that `matchesFileAccept` reads. The JSDoc above each function documents it.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
