<div align="center">
<h1 align="center">🔐 What @sgx4u/crypto-toolkit Is 🔐</h1>

<h3 align="center">Hashes, signs, encrypts, hashes passwords and makes one-time codes with safe defaults, on Web Crypto only.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/crypto-toolkit` is a set of 23 functions for the cryptography an app needs day to day. It chooses the algorithms and their settings, so you do not have to, and it runs on the Web Crypto of Node, browsers and edge runtimes.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Hash data and sign it with a shared secret
- Add two-factor sign-in with an authenticator app and recovery codes
- Sign a cookie or an email link so that nobody can change it
- Check that a webhook really comes from Stripe, GitHub, Slack or a Standard Webhooks sender
- Encrypt an API token or a file before you store it
- Hash and check passwords

It does not sign or verify a JSON Web Token; [`jose`](https://github.com/panva/jose) does. It only reads one, without trusting it. It has no argon2, scrypt or bcrypt, no public-key cryptography, no random ids, and it does not store your keys.

The [Functions section of the package README](../../../packages/crypto/README.md#functions) lists every function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
