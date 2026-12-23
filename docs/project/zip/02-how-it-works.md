<div align="center">
<h1 align="center">⚙️ How @sgx4u/zip-toolkit Works ⚙️</h1>

<h3 align="center">Writing, reading, and what is refused.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Writing](#writing)
- [Reading](#reading)
- [Why an archive is refused](#reasons)
- [Names, folders and dates](#names)

<br />

<h2 id="writing">📤 Writing</h2>

Each file is compressed, or stored as it is when that is not smaller. A path that another tool could not unpack safely, one used twice, or one that is also a folder of another (`a` and `a/b`) throws a `RangeError`, and so does anything that needs ZIP64.

```ts
import { createZip } from "@sgx4u/zip-toolkit";

const archive = await createZip({
    files: [{ path: "notes/hello.txt", content: "Hello" }],
});
// Uint8Array of 133 bytes
```

The same files give the same bytes on the same runtime and time zone. A file without `modifiedAt` is dated at the start of 1980.

<br />

<h2 id="reading">📥 Reading</h2>

You say how much may come out: `maximumSize` in bytes and `maximumFiles`. A small archive can unpack to gigabytes (a [ZIP bomb](../../glossary.md#zip-words)), and the sizes it states can be false, so the bytes are counted as they come out.

```ts
import { readZip } from "@sgx4u/zip-toolkit";

const result = await readZip({
    bytes: new Uint8Array([1, 2, 3]),
    maximumSize: 1_000_000,
    maximumFiles: 100,
});
// { isValid: false, reason: "damaged" }
```

A `filter` picks files by path. A file it leaves out is not unpacked, counts against neither limit, and may be encrypted or use another compression.

<br />

<h2 id="reasons">❓ Why an archive is refused</h2>

| Reason          | What it means                                                |
| --------------- | ------------------------------------------------------------ |
| `"damaged"`     | Not a ZIP archive, cut off, or it contradicts itself         |
| `"tooLarge"`    | More bytes or files than you allow                           |
| `"unsafePath"`  | A path that could write outside the target folder            |
| `"encrypted"`   | A file needs a password                                      |
| `"unsupported"` | ZIP64, several disks, another compression or a symbolic link |

Two entries with one path, or a file that is also a folder of another entry, make an archive `"damaged"`.

<br />

<h2 id="names">📁 Names, folders and dates</h2>

Windows PowerShell 5.1's `Compress-Archive` writes `\` between folders, and `tar` can start every path with `./`. `readZip` reads `\` as `/` and drops a leading `./`, then checks the path, so `..` stays refused.

Paths that differ in case only, such as `A.txt` and `a.txt`, are accepted, though such files overwrite each other on Windows and macOS.

Names are written as UTF-8. Some tools keep a name in an old code page and put the UTF-8 name in a Unicode Path field, which is read when its checksum matches the stored name. Otherwise a name without the UTF-8 mark is read as UTF-8 when it is valid UTF-8, and as code page 437, the format's old default, when it is not. A name in another old code page reads as the wrong letters.

Folders are part of each path and are not listed. Archives from macOS also hold `__MACOSX/` files, which a filter can leave out. A ZIP date has no time zone: it is the local time of the writer, in steps of two seconds.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
