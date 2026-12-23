<div align="center">
<h1 align="center">📧 What @sgx4u/email-toolkit Is 📧</h1>

<h3 align="center">Reads and writes email addresses and replies, suggests fixes for typos, and spots disposable, free and role addresses.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/email-toolkit` is a set of 8 functions for email addresses and plain-text mail, beyond whether an address is valid. It never changes what you give it, it never throws, and it has one dependency, `@sgx4u/validate-toolkit`.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Read the addresses pasted into an "invite people" box
- Write a sender's name and address for a mail service
- Keep only the new part of a reply that arrives by email
- Ask "Did you mean sam@gmail.com?"
- Spot a second account of the same person
- Refuse a throwaway address
- Ask for a work address on a business form
- Notice a shared mailbox such as `info@`

The [Functions section of the package README](../../../packages/email/README.md#functions) lists every function.

<br />

<h2 id="what-it-leaves-out">🚫 What it leaves out</h2>

It does not send mail, look up DNS, read raw MIME or HTML bodies, or decode encoded words such as `=?utf-8?q?...?=`. A mail service that receives messages usually gives these parts decoded.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
