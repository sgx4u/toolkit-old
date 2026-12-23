<div align="center">
<h1 align="center">⚙️ @sgx4u/redact-toolkit ⚙️</h1>

<h3 align="center">Masks and redacts personal data and secrets in text, objects and URLs, and puts redacted values back.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/redact-toolkit/v1/packages/redact/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/redact-toolkit` is 12 functions that hide private text: mask an email address, a phone number, a card number or any text, take personal data and secrets out of a text or an object with numbered placeholders and put them back, also in a stream, remove API keys and tokens before a text or a URL is logged, and cut an IP address down to its network. Every function is a named export of one entry point, so a bundler keeps only the ones you import. It depends on [`@sgx4u/string-toolkit`](https://github.com/sgx4u/toolkit/tree/develop/packages/string#readme), which splits text into the characters a reader sees, on [`@sgx4u/validate-toolkit`](https://github.com/sgx4u/toolkit/tree/develop/packages/validate#readme), which confirms what was found, and on [`@sgx4u/phone-toolkit`](https://github.com/sgx4u/toolkit/tree/develop/packages/phone#readme), which confirms phone numbers.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/redact-toolkit       # pnpm
npm install @sgx4u/redact-toolkit    # npm
yarn add @sgx4u/redact-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    anonymizeIpAddress,
    maskCreditCard,
    maskEmail,
    maskPhoneNumber,
    maskString,
    redactObject,
    redactSecrets,
    redactText,
    redactUrl,
    restoreText,
} from "@sgx4u/redact-toolkit";

maskEmail("jane@example.com");
// "j***@example.com"

maskCreditCard("4111 1111 1111 1111");
// "**** **** **** 1111"

maskPhoneNumber("+1 202-555-0147");
// "+* ***-***-0147"

maskString({ text: "secret", unmaskedStartLength: 1 });
// "s*****"

redactSecrets("token ghp_abcdefghijklmnopqrstuvwxyz1234567890");
// "token [REDACTED]"

const { text, vault } = redactText("Mail jane@example.com from 10.0.0.1");
// text: "Mail [EMAIL_1] from [IP_ADDRESS_1]"

restoreText({ text, vault });
// "Mail jane@example.com from 10.0.0.1"

redactObject({ value: { password: "hunter2", ip: "10.0.0.1" } }).value;
// { password: "[REDACTED]", ip: "[IP_ADDRESS_1]" }

redactUrl("postgres://admin:hunter2@db.example.com/app");
// "postgres://admin:[REDACTED]@db.example.com/app"

anonymizeIpAddress("203.0.113.42");
// "203.0.113.0"
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and nothing throws.** No function changes its input. An error thrown by your own `find` or `replacement` is not caught.
- **A mask keeps the shape.** Spaces, hyphens and brackets stay, so a reader still sees a card number or a phone number. A value no longer than the part to show is masked whole.
- **Masking does not check.** A mask reshapes text. Check the format first with `@sgx4u/validate-toolkit` when it matters.
- **Only secrets with a known shape or place.** `redactSecrets` finds a known prefix, a fixed length, a PEM block, a URL password and a `Bearer` or `Basic` value. A password in plain words is not found, and a URL password with an unencoded `/`, `?` or `#` is found only up to 256 characters on each side of the first one, and not when it starts with digits and then one of the three. `redactObject` and `redactUrl` also hide what sits under a secret name such as `password` or `token`.
- **Finding is not a guarantee.** `redactText` finds values with a known shape, not names or street addresses. A phone number without `+` is found only for the countries in `phoneCountries`, not in text written as a date, a time, a version, an IP address, a decimal, an amount or a reference number, and any `name@word` without a dot after the `@` counts as a UPI ID. A card number written without separators counts only when it starts with 2 to 6, and an IPv6 address needs at least three groups, or two with a digit, so `::1` is not found.
- **Streams hold back a little.** `createRedactionStream` keeps the last 256 characters until more text arrives, and up to 8,192 for a long token or a private key block. A longer value may pass.
- **A vault holds the private values.** Store it as carefully as the original text.
- **`undefined` means there is no answer.** `maskEmail` gives `undefined` for text without an address, the two number masks for text without a digit, and `anonymizeIpAddress` for text that is not an address. Do not print the original instead.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/redact-toolkit/v1/packages/redact/FUNCTIONS.md) lists all 12 in one table; `pnpm functions` writes it and these lines.

<h3 id="mask">Mask</h3>

Hide part of a value and keep its shape.

- [`maskString`](https://github.com/sgx4u/toolkit/blob/release/redact-toolkit/v1/packages/redact/src/mask-string/mask-string.ts) — Replaces the middle of `text` with a mask character.
- [`maskEmail`](https://github.com/sgx4u/toolkit/blob/release/redact-toolkit/v1/packages/redact/src/mask-email/mask-email.ts) — Masks the local part of an email address.
- [`maskCreditCard`](https://github.com/sgx4u/toolkit/blob/release/redact-toolkit/v1/packages/redact/src/mask-credit-card/mask-credit-card.ts) — Masks the digits of a card number and keeps separators in place.
- [`maskPhoneNumber`](https://github.com/sgx4u/toolkit/blob/release/redact-toolkit/v1/packages/redact/src/mask-phone-number/mask-phone-number.ts) — Masks the digits of a phone number and keeps separators in place.
- [`anonymizeIpAddress`](https://github.com/sgx4u/toolkit/blob/release/redact-toolkit/v1/packages/redact/src/anonymize-ip-address/anonymize-ip-address.ts) — Sets the host bits of an IP address to zero, so that it names a network and not one user.

<h3 id="secrets">Redact</h3>

Take personal data and secrets out of a longer text, and put them back.

- [`redactText`](https://github.com/sgx4u/toolkit/blob/release/redact-toolkit/v1/packages/redact/src/redact-text/redact-text.ts) — Replaces personal data and secrets in text with placeholders that `restoreText` can turn back.
- [`restoreText`](https://github.com/sgx4u/toolkit/blob/release/redact-toolkit/v1/packages/redact/src/restore-text/restore-text.ts) — Puts the original values back where their placeholders stand.
- [`createRedactionStream`](https://github.com/sgx4u/toolkit/blob/release/redact-toolkit/v1/packages/redact/src/create-redaction-stream/create-redaction-stream.ts) — Creates a `TransformStream` that redacts text as it flows, also a value split across chunks.
- [`createRestorationStream`](https://github.com/sgx4u/toolkit/blob/release/redact-toolkit/v1/packages/redact/src/create-restoration-stream/create-restoration-stream.ts) — Creates a `TransformStream` that puts values back in streamed text, such as a model's reply, also where a placeholder is split across chunks.
- [`redactSecrets`](https://github.com/sgx4u/toolkit/blob/release/redact-toolkit/v1/packages/redact/src/redact-secrets/redact-secrets.ts) — Replaces API keys, tokens and private keys in text before it is logged or sent to a model.
- [`redactUrl`](https://github.com/sgx4u/toolkit/blob/release/redact-toolkit/v1/packages/redact/src/redact-url/redact-url.ts) — Hides the password and the secret parameters of a URL before it is logged or reported.
- [`redactObject`](https://github.com/sgx4u/toolkit/blob/release/redact-toolkit/v1/packages/redact/src/redact-object/redact-object.ts) — Copies an object, such as a request or an error, with its secrets and personal data hidden, before it is logged or sent to a model.

<br />

<h2 id="runtime-support">🌐 Runtime support</h2>

Runtime: `universal`. Universal code uses web standards and runs in browsers, workers, and Node. Node code may use Node built-ins.

<br />

<h2 id="contributing">🤝 Contributing</h2>

Repository rules are in [CONTRIBUTING.md](https://github.com/sgx4u/toolkit/blob/develop/CONTRIBUTING.md).

Owner: `@sgx4u`

<br />

<h2 id="license">📄 License</h2>

[MIT](https://github.com/sgx4u/toolkit/blob/develop/LICENSE) © 2026 Subhajit Ghosh
