<div align="center">
<h1 align="center">⚙️ How @sgx4u/email-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [Lists of recipients](#lists)
- [Replies](#replies)
- [One mailbox, many spellings](#mailbox)
- [When it stays silent](#suggestion)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="lists">📇 Lists of recipients</h2>

A list is split at commas, semicolons and line breaks, and a quoted name can hold any of them. Two kinds of line break do not split, as in folded mail headers: one before an indented line, when the line above holds only a name, and one before a line that starts with `<`, which joins the name above it. So `Jane Doe` with `jane@x.com` indented below it is one refused entry. What is not an address is returned in `invalid`, so you can show it to the person. One case is read differently: an unquoted `Doe, Jane <jane@x.com>` is one entry, so a bare entry before a comma and an unquoted `Name <address>` becomes part of the name. A group such as `Team: a@x.com;` puts its name on its addresses, and a line that starts with another `Label:` ends a group that has no `;`. Writing an address quotes the name only when it has to, and turns line breaks into spaces.

```ts
import { formatEmailAddress, parseEmailAddresses } from "@sgx4u/email-toolkit";

parseEmailAddresses("Doe, Jane <jane@x.com>; nope");
// { addresses: [{ name: "Doe, Jane", address: "jane@x.com" }], invalid: ["nope"] }

formatEmailAddress({ name: "Acme, Inc.", address: "hi@acme.com" });
// '"Acme, Inc." <hi@acme.com>'
```

<br />

<h2 id="replies">↩️ Replies</h2>

Quoted lines, the "On … wrote:" line, Outlook's header block, signatures after `-- ` and phone lines are removed. A line that may be the sender's own words is kept. Replies written between quoted lines stay. The "On … wrote:" line is known in English, German, French, Spanish, Italian, Portuguese and Dutch. These are the common forms, not every form, so keep the whole message too. When nothing would be left, you get the whole text.

```ts
import { extractEmailReply } from "@sgx4u/email-toolkit";

extractEmailReply("> Lunch?\nSure.\n> Where?\nThe usual.");
// "Sure.\nThe usual."
```

<br />

<h2 id="mailbox">📬 One mailbox, many spellings</h2>

Gmail ignores dots and everything after a `+`. Outlook ignores only the `+` part. The function knows the rules of Gmail, Outlook (with Hotmail, Live and MSN), Yahoo, iCloud, Fastmail and Proton, and keeps the whole address of other domains. The country domains of Outlook and Yahoo are those whose mail servers were theirs on 2026-12-23.

```ts
import { normalizeEmail } from "@sgx4u/email-toolkit";

normalizeEmail("Jane.Doe+news@Outlook.com");
// "jane.doe@outlook.com"

normalizeEmail("Jane.Doe+news@Company.com");
// "jane.doe+news@company.com"
```

<br />

<h2 id="suggestion">💡 When it stays silent</h2>

A correct domain, or one that can be real, gives no suggestion. `ymail.com` is a provider of its own, not a slip of `gmail.com`.

```ts
import { getEmailSuggestion } from "@sgx4u/email-toolkit";

getEmailSuggestion("sam@hotmail.con");
// "sam@hotmail.com"

getEmailSuggestion("sam@ymail.com");
// undefined
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/email-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. Its one dependency is `@sgx4u/validate-toolkit`, and only the functions used from it reach your bundle. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
