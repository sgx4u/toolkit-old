---
id: crypto
type: module
code: [packages/crypto/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">🔐 Crypto 🔐</h1>

<h3 align="center">Hashes, signs, encrypts and makes one-time codes with safe defaults, on Web Crypto only.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **23 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/crypto`](../../../project/crypto/README.md).

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Goal](#goal)
- [Code](#code)
- [Rules](#rules)
- [Decisions](#decisions)
- [Open questions](#open-questions)
- [Tasks](#tasks)
- [Zoom](#zoom)

<br />

<h2 id="goal">🎯 Goal</h2>

Callers hash, sign, verify, encrypt and create one-time codes with safe defaults, through one small async API that runs unchanged on Node, in browsers and on edge runtimes.

1. `hashData` returns the SHA-256, SHA-384 or SHA-512 digest of text or bytes, and matches the published test vectors.
2. `signHmac` and `verifyHmac` agree with RFC 4231, and every verification compares in constant time, as `isEqualConstantTime` does.
3. `getTotpCode` and `verifyTotpCode` agree with RFC 6238, and `getHotpCode` with RFC 4226. `verifyTotpCode` accepts a `window` of steps and reports which step matched, so a code cannot be used twice. `createOneTimePasswordSecret`, `formatOneTimePasswordUri` and `createRecoveryCodes` cover the rest of a two-factor sign-in.
4. `signValue` and `verifySignedValue` detect any change to the value; `createSignedToken` adds an expiry that `verifySignedToken` enforces with an injectable clock. `decodeJwt` reads a JWT without verifying it.
5. `encryptText`, `decryptText`, `encryptBytes` and `decryptBytes` use AES-256-GCM with a fresh random nonce on every call, and decryption fails as a whole on any changed byte. A `context` ties a result to its record, and decryption takes old keys. `generateEncryptionKey` returns a key as text.
6. `hashPassword` returns one string that holds the algorithm, iterations, salt and hash, and `verifyPassword` reads the parameters back from it and says when a rehash is due.
7. `verifyWebhookSignature` checks Standard Webhooks, Stripe, GitHub and Slack signatures, with a replay window where the sender signs a time.

**Out of scope:** algorithms of our own, MD5 and SHA-1 for security use, argon2, bcrypt and scrypt, asymmetric signatures and JWT signing, TLS, key storage; random ids and strings, which are the [`id`](../id/README.md) package's; the strength of a password, which is the [`password`](../password/README.md) package's.
**Done when:** every task below is `done`, the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/crypto/package.json      name @sgx4u/crypto-toolkit, one export ".", scripts
packages/crypto/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/crypto/src/utils/        the HMAC, AES-GCM, PBKDF2, one-time code and argument helpers the functions share
packages/crypto/src/constants/    the minimum secret lengths and the iteration counts
packages/crypto/src/types/        the public types several functions share
packages/crypto/src/input-sweep.test.ts     every export called with awkward values
packages/crypto/src/hostile-input.test.ts   every reader of outside text finishes a 100,000 character input in time
packages/crypto/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/crypto/README.md         what it is, install, usage, conventions and the list of exports
```

One entry point, `@sgx4u/crypto-toolkit`, with tree-shakeable named exports that take their options on each call. The one runtime dependency is [`encoding`](../encoding/README.md).

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Only `globalThis.crypto` and `crypto.subtle`. No `node:crypto`, no dependency outside the toolkit, and no algorithm written by hand except the HOTP truncation and Base32.
- Every comparison of a secret, a signature or a code is constant-time.
- Every default is the safe one: SHA-256, a random 96-bit nonce per encryption, and the PBKDF2 iteration count OWASP recommends at the time of the task.
- No error message contains a key, a secret, a password or a plaintext.
- Base64, URL-safe Base64, Base32 and hex come from the [`encoding`](../encoding/README.md) package. Run the `reviewing-security` skill before each pull request.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ crypto/D-001 · The package uses Web Crypto only, and hashes passwords with PBKDF2</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-23, accepted by the Owner: "What you would recommend will be the best decision"

**Context.** The package must run on Node, in browsers and on edge runtimes. Web Crypto is the only cryptography all three share, and it has PBKDF2 but neither argon2 nor bcrypt.

**Decision.** Cryptographic work is async and calls `crypto.subtle`. Password hashing is PBKDF2-SHA-256 with the iteration count OWASP recommends, written into the hash string so it can be raised later. The first version has no asymmetric signatures and does not sign or verify a JWT; `decodeJwt` only reads one.

**Options.**

- **Web Crypto only, PBKDF2 for passwords** — chosen: one code path on every runtime and no native or WebAssembly dependency.
- **`node:crypto` with scrypt** — rejected: it does not run in a browser or on most edge runtimes.
- **argon2 as WebAssembly** — rejected: a large dependency and a loading step for a small package.

**Consequences.**

- An app that must use argon2 keeps its own password hashing. The README says so.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ✅ **Q-001 — Should the first version sign and verify HS256 JWTs?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Applied: no; only `decodeJwt`. Signed tokens use the package's own compact format.
- ✅ **Q-002 — May one-time codes use HMAC-SHA-1 by default?** Raised 2026-12-23. The Rules name SHA-256 as the default, while RFC 4226 is defined with SHA-1 and many authenticator apps know no other. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Applied: SHA-1 for `getHotpCode`, `getTotpCode`, `verifyTotpCode` and `formatOneTimePasswordUri`, with SHA-256 and SHA-512 as options.
- ✅ **Q-003 — What happens on a runtime that refuses 600,000 PBKDF2 iterations, as Cloudflare Workers does?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Applied: a clear error and no silent fallback; the caller may pass a lower `iterations`, down to 1,000. A stored hash that asks for more than 10,000,000 is not checked.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                           | Depends on   | Status  |
| ---------------------------------------------------------------------------------------------- | ------------ | ------- |
| [crypto/T-001](./T-001-create-the-package.md): Create the crypto package with hashing and HMAC | —            | ✅ done |
| [crypto/T-002](./T-002-one-time-passwords.md): Add one-time passwords                          | crypto/T-001 | ✅ done |
| [crypto/T-003](./T-003-signed-values.md): Add signed values and tokens                         | crypto/T-001 | ✅ done |
| [crypto/T-004](./T-004-encryption-and-passwords.md): Add encryption, keys and password hashing | crypto/T-001 | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/crypto`](../../../project/crypto/README.md) that describe this module
