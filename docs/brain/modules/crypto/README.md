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
    <img src="https://img.shields.io/badge/PLANNED-6b7280?style=for-the-badge&labelColor=353535" alt="Planned" />
</p>
</div>

<br />

> [!NOTE]
> **Planned, not built.** `packages/crypto` does not exist. This page is the plan for `@sgx4u/crypto-toolkit`: what it must do, its 32 planned exports, its rules and the tasks that build it. A name or a signature may change while a task builds it; the Goal may not, without the Owner.

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Goal](#goal)
- [Planned exports](#planned-exports)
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
2. `signHmac` and `verifyHmac` agree with RFC 4231, and every verification compares in constant time.
3. `getTotpCode` and `verifyTotpCode` agree with RFC 6238, and `getHotpCode` with RFC 4226. They accept a `window` of steps and report which step matched, so a code cannot be used twice.
4. `signValue` and `verifySignedValue` detect any change to the value; `createSignedToken` adds an expiry that `verifySignedToken` enforces with an injectable clock.
5. `encryptText` and `decryptText` use AES-GCM with a fresh random nonce on every call, and decryption fails as a whole on any changed byte.
6. `hashPassword` returns one string that holds the algorithm, iterations, salt and hash, and `verifyPassword` reads the parameters back from it and says when a rehash is due.

**Out of scope:** algorithms of our own, MD5 and SHA-1 for security use, argon2, bcrypt and scrypt, asymmetric signatures and JWT signing, TLS, key storage; random ids, which are planned for [`id`](../id/README.md); the strength of a password, which is the [`password`](../password/README.md) package's.
**Done when:** every task below is `done`, the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="planned-exports">🧰 Planned exports</h2>

32 exports. A function that takes one value takes it directly; one that takes several takes one flat object. The task that builds an export decides its exact signature.

- An export that only copies a built-in, or that another package has by then, is left out ([array/D-002](../array/README.md#d-002), [product D-003](../../product.md#d-003)).
- An export covers the general use case, and an argument that would give a wrong result is a clear error ([product D-004](../../product.md#d-004) and [D-005](../../product.md#d-005)).

<h3 id="hashing-and-hmac">🔹 Hashing and HMAC</h3>

Built by [T-001](./T-001-create-the-package.md).

| Export                | What it does                                                             |
| --------------------- | ------------------------------------------------------------------------ |
| `hashData`            | Returns the digest of text or bytes; options `algorithm` and `encoding`. |
| `verifyHash`          | True when data has the given digest, compared in constant time.          |
| `signHmac`            | Returns the HMAC of data under a secret.                                 |
| `verifyHmac`          | True when an HMAC is valid, compared in constant time.                   |
| `isEqualConstantTime` | Compares two strings or byte arrays without leaking where they differ.   |
| `getRandomBytes`      | Returns secure random bytes.                                             |
| `getRandomString`     | Returns a secure random string from an alphabet, with no modulo bias.    |

<h3 id="onetime-passwords">🔹 One-time passwords</h3>

Built by [T-002](./T-002-one-time-passwords.md).

| Export                        | What it does                                                           |
| ----------------------------- | ---------------------------------------------------------------------- |
| `createOneTimePasswordSecret` | Returns a random Base32 secret.                                        |
| `getTotpCode`                 | Returns the time-based code for a moment.                              |
| `verifyTotpCode`              | Checks a time-based code within a window and returns the matched step. |
| `getHotpCode`                 | Returns the counter-based code.                                        |
| `verifyHotpCode`              | Checks a counter-based code within a look-ahead window.                |
| `formatOneTimePasswordUri`    | Writes the `otpauth://` URI an authenticator app scans.                |
| `parseOneTimePasswordUri`     | Reads an `otpauth://` URI.                                             |
| `createRecoveryCodes`         | Returns a set of random single-use recovery codes.                     |

<h3 id="signed-values-and-tokens">🔹 Signed values and tokens</h3>

Built by [T-003](./T-003-signed-values.md).

| Export              | What it does                                                                                 |
| ------------------- | -------------------------------------------------------------------------------------------- |
| `signValue`         | Returns `value.signature`, for cookies and links.                                            |
| `verifySignedValue` | Returns the value when the signature is valid, with support for old secrets, or `undefined`. |
| `createSignedToken` | Returns a compact token with a JSON payload, an expiry and an HMAC.                          |
| `verifySignedToken` | Returns the payload when the token is valid and not expired, or a typed failure.             |
| `decodeJwt`         | Reads the header and payload of a JWT without verifying it.                                  |
| `isJwtExpired`      | True when an unverified JWT's `exp` has passed.                                              |

<h3 id="encryption-and-keys">🔹 Encryption and keys</h3>

Built by [T-004](./T-004-encryption-and-passwords.md).

| Export                  | What it does                                                                                                |
| ----------------------- | ----------------------------------------------------------------------------------------------------------- |
| `generateEncryptionKey` | Creates an AES-GCM key.                                                                                     |
| `exportEncryptionKey`   | Writes a key as base64url text.                                                                             |
| `importEncryptionKey`   | Reads a key from text or bytes.                                                                             |
| `encryptText`           | Encrypts text with a key or a password and returns one string with the version, salt, nonce and ciphertext. |
| `decryptText`           | Decrypts that string, or fails without detail.                                                              |
| `encryptBytes`          | The same for bytes.                                                                                         |
| `decryptBytes`          | The same for bytes.                                                                                         |
| `deriveKey`             | Derives a key from a password (PBKDF2) or from key material (HKDF).                                         |

<h3 id="passwords">🔹 Passwords</h3>

Built by [T-004](./T-004-encryption-and-passwords.md).

| Export                | What it does                                                              |
| --------------------- | ------------------------------------------------------------------------- |
| `hashPassword`        | Returns a self-describing PBKDF2-SHA-256 hash string.                     |
| `verifyPassword`      | Checks a password against a hash string and reports `needsRehash`.        |
| `needsPasswordRehash` | True when a hash string uses weaker parameters than the current defaults. |

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/crypto/    not created yet; crypto/T-001 creates it with `pnpm exec turbo gen package`
```

One entry point, `@sgx4u/crypto-toolkit`, with tree-shakeable named exports that take their options on each call. A large data set is a file of its own in `src/data/`, imported only by the functions that need it.

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Only `globalThis.crypto` and `crypto.subtle`. No `node:crypto`, no dependency outside the toolkit, and no algorithm written by hand except the HOTP truncation and Base32.
- Every comparison of a secret, a signature or a code is constant-time.
- Every default is the safe one: SHA-256, a random 96-bit nonce per encryption, and the PBKDF2 iteration count OWASP recommends at the time of the task.
- No error message contains a key, a secret, a password or a plaintext.
- Base64, URL-safe Base64 and hex come from the [`encoding`](../encoding/README.md) package. Run the `reviewing-security` skill before each pull request.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ crypto/D-001 · The package uses Web Crypto only, and hashes passwords with PBKDF2</h3>

<img src="https://img.shields.io/badge/STATUS_-_PROPOSED-6b7280?style=for-the-badge&labelColor=353535" alt="Status: proposed" /> proposed 2026-12-23, waiting for the Owner

**Context.** The package must run on Node, in browsers and on edge runtimes. Web Crypto is the only cryptography all three share, and it has PBKDF2 but neither argon2 nor bcrypt.

**Decision.** Cryptographic work is async and calls `crypto.subtle`. Password hashing is PBKDF2-SHA-256 with the iteration count OWASP recommends, written into the hash string so it can be raised later. The first version has no asymmetric signatures and does not sign or verify a JWT; `decodeJwt` only reads one.

**Options.**

- **Web Crypto only, PBKDF2 for passwords** — preferred: one code path on every runtime and no native or WebAssembly dependency.
- **`node:crypto` with scrypt** — it does not run in a browser or on most edge runtimes.
- **argon2 as WebAssembly** — a large dependency and a loading step for a small package.

**Consequences.**

- An app that must use argon2 keeps its own password hashing. The README says so.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- 🟠 **Q-001 — Should the first version sign and verify HS256 JWTs?** Raised 2026-12-23. Default applied: no; only `decodeJwt`. Signed tokens use the package's own compact format.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                           | Depends on   | Status   |
| ---------------------------------------------------------------------------------------------- | ------------ | -------- |
| [crypto/T-001](./T-001-create-the-package.md): Create the crypto package with hashing and HMAC | —            | 🟢 ready |
| [crypto/T-002](./T-002-one-time-passwords.md): Add one-time passwords                          | crypto/T-001 | ⬜ todo  |
| [crypto/T-003](./T-003-signed-values.md): Add signed values and tokens                         | crypto/T-001 | ⬜ todo  |
| [crypto/T-004](./T-004-encryption-and-passwords.md): Add encryption, keys and password hashing | crypto/T-001 | ⬜ todo  |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: none yet; crypto/T-001 writes `docs/project/crypto/`
