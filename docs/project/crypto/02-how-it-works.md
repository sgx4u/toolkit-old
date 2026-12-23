<div align="center">
<h1 align="center">🔐 How @sgx4u/crypto-toolkit Works 🔐</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Mistakes and bad data](#contract)
- [Passwords](#passwords)
- [Encryption](#encryption)
- [Signed values and tokens](#signed)
- [Webhooks](#webhooks)
- [One-time codes](#codes)

<br />

<h2 id="contract">🧊 Mistakes and bad data</h2>

A mistake in your code throws a `RangeError` that names the function and the argument: a short secret, a key of the wrong size, a number out of range. Data from outside never throws for being wrong. It gives `false`, `undefined` or a result with a `reason`. No message holds a secret.

A browser gives `crypto.subtle` only to a page on HTTPS or localhost. Anywhere else the function says so in its error.

<br />

<h2 id="passwords">🔑 Passwords</h2>

```ts
import { hashPassword, verifyPassword } from "@sgx4u/crypto-toolkit";

const hash = await hashPassword({ password: "correct horse" });
// "$pbkdf2-sha256$i=600000$…salt…$…hash…"

await verifyPassword({ password: "correct horse", hash });
// { isValid: true, needsRehash: false }
```

The string holds its own salt and iteration count. When `needsRehash` is `true`, hash the password again while you still have it. The count is PBKDF2-SHA-256 with 600,000 iterations. A runtime that refuses it, such as Cloudflare Workers with its limit of 100,000, gives an error; the count is lowered only when you pass `iterations`. A stored string that asks for more than 10,000,000 iterations is not checked, so a planted value cannot keep the processor busy.

<br />

<h2 id="encryption">🔒 Encryption</h2>

```ts
import {
    decryptText,
    encryptText,
    generateEncryptionKey,
} from "@sgx4u/crypto-toolkit";

const key = generateEncryptionKey(); // once, then keep it as a secret
const encrypted = await encryptText({ text: "token", key, context: "user:1" });

await decryptText({ encrypted, key, context: "user:1" });
// "token"

await decryptText({ encrypted, key, context: "user:2" });
// undefined
```

It is AES-256-GCM with a new random nonce each time. A `context` is not stored in the result; it ties the result to a record, so it cannot be copied into another. To change the key, encrypt with the new one and pass the earlier ones as `oldKeys` when you decrypt.

<br />

<h2 id="signed">✍️ Signed values and tokens</h2>

A signed value can be read by anyone and changed by no one. `signValue` never expires; `createSignedToken` does. The secret has 32 bytes or more, and `oldSecrets` keeps earlier signatures valid while you change it.

```ts
import { createSignedToken, verifySignedToken } from "@sgx4u/crypto-toolkit";

const secret = process.env.TOKEN_SECRET!;
const token = await createSignedToken({
    payload: { userId: 42 },
    secret,
    expiresIn: 900,
});

await verifySignedToken({ token, secret });
// { isValid: true, payload: { userId: 42 } }
```

<br />

<h2 id="webhooks">📨 Webhooks</h2>

`verifyWebhookSignature` takes the raw body, the headers, the secret and the sender's format. A body that your framework parsed and you wrote again no longer matches. A timestamp more than 300 seconds off is refused. GitHub signs no time, so remember the delivery ids you have handled.

<br />

<h2 id="codes">📱 One-time codes</h2>

The codes follow RFC 4226 and RFC 6238 with HMAC-SHA-1 by default, which authenticator apps expect. `verifyTotpCode` gives the time step that matched. Store it and accept only a later one, limit the attempts, and encrypt the secret with `encryptText`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
