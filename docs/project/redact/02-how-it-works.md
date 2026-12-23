<div align="center">
<h1 align="center">⚙️ How @sgx4u/redact-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [How much stays visible](#how-much)
- [Taking values out and putting them back](#placeholders)
- [Text that arrives in pieces](#streams)
- [Objects and URLs](#objects)
- [IP addresses](#addresses)
- [What redactSecrets cannot see](#limits)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws on its own. An error from a `find` or `replacement` function of yours is passed on. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="how-much">👁️ How much stays visible</h2>

Each mask has a safe default and takes a length. The mask character is yours to choose. A text, a card number, a phone number or the local part of an address that is no longer than the part to show is masked whole.

```ts
import { maskEmail, maskPhoneNumber } from "@sgx4u/redact-toolkit";

maskPhoneNumber({ text: "555-0147", unmaskedEndLength: 2 });
// "***-**47"

maskEmail({ text: "jane@example.com", unmaskedDomain: false });
// "j***@*******.***"
```

<br />

<h2 id="placeholders">🔁 Taking values out and putting them back</h2>

`redactText` finds email addresses, card numbers, IP addresses, MAC addresses, phone numbers, IBANs, US Social Security numbers, Aadhaar numbers, PANs, UPI IDs and secrets. Each one becomes a numbered placeholder, and the vault remembers what it stood for. The vault is a plain record, so you can store it as JSON and pass it back to keep numbering. Keep it as private as the text itself.

```ts
import { redactText, restoreText } from "@sgx4u/redact-toolkit";

const { text, vault } = redactText("Mail jane@example.com");
// "Mail [EMAIL_1]"

restoreText({ text, vault });
// "Mail jane@example.com"
```

A card number written without separators counts only when it starts with 2 to 6, as the numbers of the large card networks do, so most timestamps and long IDs stay. An IPv6 address needs at least three groups, or two with a digit, so code such as `a[::2]` stays, and so does `::1`.

A valid phone number written with `+` needs no country, but it is missed when a letter, a digit or `_` touches it. Without `+` a number is found only for the countries you name in `phoneCountries`, and not in what is written as a date, a time, a version, an IP address, a decimal, an amount or a reference number, so logs keep their timestamps. A phone number written like one of these is missed. Where two finds overlap, the one that starts first, then the longer one, is replaced whole, and the other is replaced from where it ends, so no part of either stays visible. A card number after other digits can so come out as two placeholders.

<br />

<h2 id="streams">🌊 Text that arrives in pieces</h2>

`createRedactionStream` and `createRestorationStream` are web `TransformStream`s. The redacting one keeps the last 256 characters until it knows no value is cut in half, and up to 8,192 for a long token or a private key block. A value longer than that may pass. The restoring one holds back only an unfinished `[`.

<br />

<h2 id="objects">🗂️ Objects and URLs</h2>

`redactObject` copies a request, an error or a tool result. A `fetch` request or response is copied without its body, and an object held in two places is copied once. An object that is part of a loop is written at its first place only. The value under a secret name, such as `password`, `authorization` or `apiKey`, is hidden whole and is not kept in the vault. A name whose last word is `pass` or `pwd`, such as `SMTP_PASS`, is secret too. Every other string is searched as `redactText` does, and a string that is wholly `name=value&name=value` is read as a query. What cannot be read or copied, such as a getter that throws or a reference back to a parent, becomes a marker. Numbers under ordinary names stay.

Secrets and personal data are also found right after an escape, such as the `\n` of a JSON string or the `%3D` of an encoded URL.

`redactUrl` changes only the password and the secret parameters of a URL, and leaves the rest character for character.

```ts
import { redactObject, redactUrl } from "@sgx4u/redact-toolkit";

redactObject({ value: { token: "abc", page: 2 } }).value;
// { token: "[REDACTED]", page: 2 }

redactUrl("/callback?code=abc123&page=2");
// "/callback?code=[REDACTED]&page=2"
```

<br />

<h2 id="addresses">🌐 IP addresses</h2>

`anonymizeIpAddress` keeps the first 24 bits of an IPv4 address and the first 48 of an IPv6 address, so visits can still be counted by network. Text that is not an address gives `undefined`.

```ts
import { anonymizeIpAddress } from "@sgx4u/redact-toolkit";

anonymizeIpAddress("2001:db8:1:2::7");
// "2001:db8:1::"
```

<br />

<h2 id="limits">⚠️ What redactSecrets cannot see</h2>

A key from a known service has a prefix, and a URL password or a `Bearer` value has a place of its own, so they are found. A password that is an ordinary word in a sentence looks like any other word, so it stays. Keep such values out of the text in the first place. A URL password that holds `/`, `?` or `#` without percent-encoding is found only with at most 256 characters on each side of the first such mark, and not at all when it starts with digits and then one of the three, or with digits, then `,` or `;` and a `name=`, since that reads as a port.

```ts
import { redactSecrets } from "@sgx4u/redact-toolkit";

redactSecrets("password is hunter2");
// "password is hunter2"
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/redact-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. Of its dependencies, `string`, `validate` and `phone`, only the functions used reach your bundle. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
