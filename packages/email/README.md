<div align="center">
<h1 align="center">⚙️ @sgx4u/email-toolkit ⚙️</h1>

<h3 align="center">Reads and writes email addresses and replies, suggests fixes for typos, and spots disposable, free and role addresses.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/email-toolkit/v1/packages/email/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/email-toolkit` is 8 functions for email addresses and plain-text mail: names and addresses from a recipient list or a header, the header form of a name and address, the new part of a reply, the address someone meant, one form for all spellings of a mailbox, and whether the address is throwaway, free or shared. Every function is a named export of one entry point, so a bundler keeps only the ones you import. It depends only on [`@sgx4u/validate-toolkit`](https://github.com/sgx4u/toolkit/tree/develop/packages/validate#readme), whose `isEmail` decides what an email address is.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/email-toolkit       # pnpm
npm install @sgx4u/email-toolkit    # npm
yarn add @sgx4u/email-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    extractEmailReply,
    formatEmailAddress,
    getEmailSuggestion,
    isDisposableEmail,
    isFreeEmailProvider,
    isRoleEmail,
    normalizeEmail,
    parseEmailAddresses,
} from "@sgx4u/email-toolkit";

parseEmailAddresses('"Doe, Jane" <jane@x.com>, bob@y.org; nope');
// {
//     addresses: [
//         { name: "Doe, Jane", address: "jane@x.com" },
//         { address: "bob@y.org" },
//     ],
//     invalid: ["nope"],
// }

formatEmailAddress({ name: "Acme, Inc.", address: "hi@acme.com" });
// '"Acme, Inc." <hi@acme.com>'

extractEmailReply("Yes.\n\nOn 3 May 2026, Sam wrote:\n> Friday?");
// "Yes."

getEmailSuggestion("sam@gmial.com");
// "sam@gmail.com"

normalizeEmail("Jane.Doe+news@Gmail.com");
// "janedoe@gmail.com"

isDisposableEmail("user@mailinator.com");
// true

isFreeEmailProvider("user@gmail.com");
// true

isRoleEmail("admin@example.com");
// true
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Nothing is mutated, and nothing throws.** No function changes its input, and every list or object it makes is a separate one.
- **Text that is not an address.** It gives `false` from a check, `undefined` from `normalizeEmail`, `getEmailSuggestion` and `formatEmailAddress`, and `parseEmailAddresses` lists it in `invalid`. Check the format itself with `isEmail` of `@sgx4u/validate-toolkit`.
- **Keep the address as typed.** `normalizeEmail` is for comparing two addresses. Send mail to the one the person typed.
- **A suggestion is a question.** Show it as "Did you mean …?" and let the person decide.
- **Tables age.** The lists of domains and providers are those of the release. A domain that appears later is not on them.
- **A reply is read by common forms.** `extractEmailReply` knows the usual marks of mail programs, and keeps a line that may be the sender's own words. Keep the whole message as well.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/email-toolkit/v1/packages/email/FUNCTIONS.md) lists all 8 in one table; `pnpm functions` writes it and these lines.

<h3 id="read-and-write">Read and write</h3>

Work with the addresses and the text of a message.

- [`parseEmailAddresses`](https://github.com/sgx4u/toolkit/blob/release/email-toolkit/v1/packages/email/src/parse-email-addresses/parse-email-addresses.ts) — Reads the names and addresses of a recipient list or a mail header.
- [`formatEmailAddress`](https://github.com/sgx4u/toolkit/blob/release/email-toolkit/v1/packages/email/src/format-email-address/format-email-address.ts) — Writes a name and an email address as one mailbox of a mail header.
- [`extractEmailReply`](https://github.com/sgx4u/toolkit/blob/release/email-toolkit/v1/packages/email/src/extract-email-reply/extract-email-reply.ts) — Keeps what the sender of a plain-text email wrote and drops the rest of the thread.

<h3 id="correct">Correct</h3>

Fix a typing slip, or write one form for a mailbox.

- [`getEmailSuggestion`](https://github.com/sgx4u/toolkit/blob/release/email-toolkit/v1/packages/email/src/get-email-suggestion/get-email-suggestion.ts) — Suggests the address someone meant when its mail provider is mistyped.
- [`normalizeEmail`](https://github.com/sgx4u/toolkit/blob/release/email-toolkit/v1/packages/email/src/normalize-email/normalize-email.ts) — Writes one form of an email address for all spellings of its mailbox.

<h3 id="classify">Classify</h3>

Learn what kind of address it is.

- [`isDisposableEmail`](https://github.com/sgx4u/toolkit/blob/release/email-toolkit/v1/packages/email/src/is-disposable-email/is-disposable-email.ts) — Reports whether the domain of an email address is a throwaway mail service.
- [`isFreeEmailProvider`](https://github.com/sgx4u/toolkit/blob/release/email-toolkit/v1/packages/email/src/is-free-email-provider/is-free-email-provider.ts) — Reports whether an email address uses a free consumer mailbox provider.
- [`isRoleEmail`](https://github.com/sgx4u/toolkit/blob/release/email-toolkit/v1/packages/email/src/is-role-email/is-role-email.ts) — Reports whether an email address names a role or a shared mailbox.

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
