<div align="center">
<h1 align="center">⚙️ How @sgx4u/encoding-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [Any text works](#any-text)
- [Bytes](#bytes)
- [Domain names](#domains)
- [Text that is not in the form](#no-answer)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="any-text">🌍 Any text works</h2>

The browser's own `btoa` throws on a character above U+00FF. These functions write the text as UTF-8 first.

```ts
import { decodeBase64, encodeBase64 } from "@sgx4u/encoding-toolkit";

encodeBase64("😀");
// "8J+YgA=="

decodeBase64("8J+YgA==");
// "😀"
```

<br />

<h2 id="bytes">💾 Bytes</h2>

An image, a key or a hash is not text. The encoders take a `Uint8Array` or an `ArrayBuffer` as well as a string, and the decoders ending in `ToBytes` give a `Uint8Array` back, which Web Crypto, `Blob` and `fetch` accept. Their types need TypeScript 5.7 or newer.

```ts
import { decodeBase64ToBytes, encodeHex } from "@sgx4u/encoding-toolkit";

decodeBase64ToBytes("iVA=");
// Uint8Array [137, 80]

encodeHex(new Uint8Array([137, 80]));
// "8950"
```

The Base64 and Base32 decoders skip spaces and line breaks, so wrapped text such as an email body is read. Padding may be left out. The hex decoders accept hex digits only.

<br />

<h2 id="domains">🌐 Domain names</h2>

The Punycode pair reads names as DNS and certificates write them.

```ts
import { toPunycode } from "@sgx4u/encoding-toolkit";

toPunycode("*.bücher.de.");
// "*.xn--bcher-kva.de."

toPunycode("_dmarc.example.com");
// "_dmarc.example.com"
```

A name is first mapped as browsers map it, so `I❤️.ws` and `i❤.ws` give the same result. A name with a zero-width joiner or non-joiner gives `undefined`, and the rules for right-to-left text are not checked.

<br />

<h2 id="no-answer">❓ Text that is not in the form</h2>

A decoder never guesses. Wrong text gives `undefined`.

```ts
import {
    decodeBase64,
    decodeBase64Url,
    decodeHex,
} from "@sgx4u/encoding-toolkit";

decodeBase64("@@@");
// undefined

decodeBase64Url("a+b/");
// undefined

decodeHex("zz");
// undefined
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/encoding-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The package has no dependencies. The JSDoc above each function documents it.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
