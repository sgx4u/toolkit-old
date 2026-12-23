<div align="center">
<h1 align="center">⚙️ @sgx4u/crypto-toolkit ⚙️</h1>

<h3 align="center">Hashes, signs, encrypts, hashes passwords and makes one-time codes with safe defaults, on Web Crypto only.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/crypto-toolkit` is 23 functions for the cryptography an app needs: hashes and HMAC, one-time codes, signed values and tokens, webhook signatures, encryption and password hashes. All of it runs on Web Crypto, on Node, in browsers and on edge runtimes. Every function is a named export of one entry point, so a bundler keeps only the ones you import. Its one dependency is `@sgx4u/encoding-toolkit`.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/crypto-toolkit       # pnpm
npm install @sgx4u/crypto-toolkit    # npm
yarn add @sgx4u/crypto-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`). Its types need TypeScript 5.7 or newer.

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    decryptText,
    encryptText,
    hashPassword,
    verifyPassword,
    verifyWebhookSignature,
} from "@sgx4u/crypto-toolkit";

const hash = await hashPassword({ password });
const result = await verifyPassword({ password, hash });
// { isValid: true, needsRehash: false }

const key = process.env.ENCRYPTION_KEY!; // made once by generateEncryptionKey()
const context = `user:${userId}:apiToken`;
const encrypted = await encryptText({ text: apiToken, key, context });
await decryptText({ encrypted, key, context });
// the apiToken, or undefined for a changed value, key or context

const webhook = await verifyWebhookSignature({
    body: rawBody,
    headers: request.headers,
    secret: process.env.STRIPE_WEBHOOK_SECRET!,
    format: "stripe",
});
// { isValid: true } or { isValid: false, reason: "expired" }
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Web Crypto only.** No `node:crypto` and no hand-written ciphers. The functions that hash, sign or encrypt are async.
- **HTTPS or localhost in a browser.** A page served over plain HTTP has no `crypto.subtle`; a function that needs it throws an error that says so.
- **Your mistake throws, outside data does not.** A short secret, an encryption key that is not 32 bytes of Base64 or a number out of range is a `RangeError`. A changed token, a wrong password, the wrong key or unreadable text gives `false`, `undefined` or a result with a `reason`.
- **Secrets stay out of messages.** No error holds a secret, a key, a password or a plaintext.
- **Comparisons take constant time.** Signatures, codes and password hashes are never compared with `===`.
- **Secrets have a minimum length.** 32 bytes for signed values and tokens, 10 bytes for one-time codes, exactly 32 bytes for an encryption key. HMAC takes any secret but an empty one, because another service chooses it.
- **Nothing is mutated.** No function changes its input.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/FUNCTIONS.md) lists all 23 in one table; `pnpm functions` writes it and these lines.

<h3 id="hashing">Hashing and HMAC</h3>

Digests and signatures for data.

- [`hashData`](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/src/hash-data/hash-data.ts) — Hashes text or bytes with SHA-2 and writes the digest as text.
- [`signHmac`](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/src/sign-hmac/sign-hmac.ts) — Signs data with a shared secret (HMAC, RFC 2104) and writes the signature as text.
- [`verifyHmac`](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/src/verify-hmac/verify-hmac.ts) — Tells whether a signature is the HMAC of the data under the secret.
- [`isEqualConstantTime`](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/src/is-equal-constant-time/is-equal-constant-time.ts) — Compares two texts or byte arrays in a time that does not show where they differ.

<h3 id="one-time-passwords">One-time passwords</h3>

Two-factor sign-in with an authenticator app.

- [`createOneTimePasswordSecret`](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/src/create-one-time-password-secret/create-one-time-password-secret.ts) — Creates a random secret for an authenticator app, as 32 Base32 characters.
- [`formatOneTimePasswordUri`](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/src/format-one-time-password-uri/format-one-time-password-uri.ts) — Writes the `otpauth://` URI an authenticator app reads from a QR code.
- [`getTotpCode`](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/src/get-totp-code/get-totp-code.ts) — Gives the time-based one-time code (TOTP, RFC 6238) of a moment.
- [`verifyTotpCode`](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/src/verify-totp-code/verify-totp-code.ts) — Checks a time-based one-time code and says which time step it belongs to.
- [`getHotpCode`](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/src/get-hotp-code/get-hotp-code.ts) — Gives the counter-based one-time code (HOTP, RFC 4226).
- [`createRecoveryCodes`](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/src/create-recovery-codes/create-recovery-codes.ts) — Creates single-use recovery codes, for a person who has lost the device that makes their one-time codes.

<h3 id="signed-values">Signed values, tokens and webhooks</h3>

Data that must come back unchanged, and requests that must come from the sender.

- [`signValue`](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/src/sign-value/sign-value.ts) — Signs a text, for a cookie or a link that must come back unchanged.
- [`verifySignedValue`](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/src/verify-signed-value/verify-signed-value.ts) — Gives the value of a signed text when its signature is right.
- [`createSignedToken`](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/src/create-signed-token/create-signed-token.ts) — Creates a token that carries JSON data, expires, and cannot be changed, for a link in an email or a short session.
- [`verifySignedToken`](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/src/verify-signed-token/verify-signed-token.ts) — Checks a signed token and gives its data.
- [`decodeJwt`](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/src/decode-jwt/decode-jwt.ts) — Reads the header and the claims of a JSON Web Token without verifying it.
- [`verifyWebhookSignature`](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/src/verify-webhook-signature/verify-webhook-signature.ts) — Checks that a webhook was sent by someone who knows the signing secret.

<h3 id="encryption">Encryption</h3>

AES-256-GCM with a random nonce and a key you keep.

- [`generateEncryptionKey`](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/src/generate-encryption-key/generate-encryption-key.ts) — Creates a random AES-256 key as 43 characters of URL-safe Base64, ready for an environment variable.
- [`encryptText`](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/src/encrypt-text/encrypt-text.ts) — Encrypts a text with AES-256-GCM into one string, such as for a database column.
- [`decryptText`](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/src/decrypt-text/decrypt-text.ts) — Gives back the text `encryptText` encrypted.
- [`encryptBytes`](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/src/encrypt-bytes/encrypt-bytes.ts) — Encrypts bytes with AES-256-GCM, such as a file before it is stored.
- [`decryptBytes`](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/src/decrypt-bytes/decrypt-bytes.ts) — Gives back the bytes `encryptBytes` encrypted.

<h3 id="passwords">Passwords</h3>

PBKDF2-SHA-256 hashes that carry their own settings.

- [`hashPassword`](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/src/hash-password/hash-password.ts) — Hashes a password with PBKDF2-SHA-256 into one string to store.
- [`verifyPassword`](https://github.com/sgx4u/toolkit/blob/release/crypto-toolkit/v1/packages/crypto/src/verify-password/verify-password.ts) — Checks a password against a string `hashPassword` returned.

<br />

<h2 id="passwords-on-edge">🧱 Password hashing on edge runtimes</h2>

`hashPassword` uses 600,000 iterations, the count the [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) gives. Some runtimes refuse it: Cloudflare Workers allows at most 100,000. There the function throws an error that says so, and it never lowers the count by itself. Pass `iterations: 100_000` to `hashPassword` and `verifyPassword` only if you accept the weaker hash. A hash made with 600,000 iterations cannot be checked on such a runtime.

<br />

<h2 id="not-here">🚫 What to use for the rest</h2>

- **Signing or verifying a JWT**, such as a token from an identity provider: use [`jose`](https://github.com/panva/jose). `decodeJwt` only reads a token and proves nothing. `createSignedToken` is for tokens your own app both writes and reads.
- **argon2, scrypt or bcrypt:** use a library that has them; Web Crypto does not.
- **Public-key signatures and encryption:** use `crypto.subtle` or `jose`.
- **Storing and rotating keys:** use your platform's secret store or a key management service.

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
