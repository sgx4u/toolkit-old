---
id: validate
type: module
code: [packages/validate/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Validate ⚙️</h1>

<h3 align="center">Format checks for text: email, URL, UUID, IP address, IBAN, card number, postal code and more, with Zod's rules where Zod has the format.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **87 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/validate`](../../../project/validate/README.md).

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

Callers ask whether a text is in a format and usually get `true` or `false`. For a format the package already knows, a function can answer more than yes or no ([D-005](#d-005)).

1. Every check takes text and returns a boolean. The list functions return the countries a country-table check knows, as a separate array on each call. `getCreditCardBrand` returns a brand or `undefined`. `getParcelCarrier` returns a carrier or `undefined`.
2. A [Zod-backed check](../../../glossary.md#validate-words) returns what the matching Zod schema returns ([D-002](#d-002)): `isEmail`, `isUrl`, `isUuid`, `isUlid`, `isCuid`, `isCuid2`, `isNanoId`, `isKsuid`, `isXid`, `isEmoji`, `isIp`, `isIpRange`, `isMacAddress`, `isBase64`, `isJwt`, `isE164`, `isHash`, `isHexadecimal`, `isIsoDate`, `isIsoTime`, `isIsoDateTime` and `isIsoDuration`.
3. Every other check follows the rules its JSDoc states: character classes, encodings, hostnames, ports, media types, data and `mailto:` URLs, colors, coordinates, version numbers, check-digit numbers, postal codes, VAT numbers, tax numbers, national identity numbers, passport numbers, license plates, ISO country and currency codes, language tags, JSON, top-level domains, IMEI, ISIN, CUSIP, SEDOL, LEI, ABA routing numbers, national bank codes, the shape of a UPI ID, cryptocurrency addresses, a card brand, a card security code, a card expiry date, a public IP address, membership of a CIDR range, a GTIN, a VIN, a parcel tracking number, a safe redirect, a safe relative path, a reserved username and a file name. `isVat` passes a number by the same rule as `isTaxId` ([Rules](#rules)). `isTrackingNumber` reads UPS, FedEx, USPS, DHL, Amazon and the UPU S10 postal form of every country. `isFileName` refuses invisible direction characters. `isCountryCode` accepts Kosovo's `XK` only when asked.
4. No function throws. Text that is not in the format gives `false`, or `undefined` from a function that returns text.
5. A check reads the text only. It does not look up a domain, a bank or a live registry, and it does not verify a signature. Country-table checks use the plans and patterns shipped with the package ([D-004](#d-004)).
6. Nothing mutates its input.
7. One entry point, `@sgx4u/validate-toolkit`, with tree-shakeable named exports that take their options on each call. Zod is the only dependency ([D-003](#d-003)).

**Out of scope:** numbering plans of telephone numbers, which are the [`phone`](../phone/README.md) package's; mail providers, which are the [`email`](../email/README.md) package's; passwords, which are the [`password`](../password/README.md) package's; schemas, parsing a value into another type, and error messages, which are Zod's work; predicates that describe text, such as its case, which are the [`string`](../string/README.md) package's. An answer other than yes or no about a format this package does not check is out of scope too ([D-005](#d-005)).
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/validate/package.json      name @sgx4u/validate-toolkit, one export ".", the zod dependency, scripts
packages/validate/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/validate/src/utils/        helpers two or more functions share: arguments, ASCII case, checksums, CSS color functions, hexadecimal text, HTTP tokens, IP address parsing, letter scripts, parcel tracking, tax and identity rules
packages/validate/src/types/        the shared locale type
packages/validate/src/data/         postal-code patterns, VAT countries and VAT rules, reserved usernames, bank-code countries, tax and identity rules, passport and license-plate patterns, ISO 3166-1, ISO 4217, IANA TLDs and card IIN ranges
packages/validate/src/input-sweep.test.ts     the input sweep: every export called with awkward values on frozen input
packages/validate/src/hostile-input.test.ts   every check finishes a 100,000 character input in time
packages/validate/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/validate/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- No function throws. A check returns `false` for text it cannot accept. A Zod-backed check calls `safeParse`, never `parse`.
- A Zod-backed check adds no rule of its own and removes none: its answer is `schema.safeParse(text).success`. An option exists only when Zod can express it, and each allowed value maps to one schema.
- Zod is imported from `zod/mini`, by name. A schema is built inside the function on its first call and kept in a module variable, or in a `Map` keyed by the option when the option chooses the schema. No schema is built when the module loads, so a bundler can drop a check that is not imported.
- When an option chooses the Zod schema (`version` of `isUuid`, `delimiter` of `isMacAddress`, `algorithm` and `encoding` of `isHash`), a value that names no schema gives `false` before any schema is built, because Zod throws when it is asked to build a schema it does not have. This is the nothing-throws rule, not a check of the argument's type: every other option is read as its type says.
- Types are the contract: no run-time check of a typed argument. The places a function looks at the kind of a value are the bare form of a call (`readTextArguments` in `utils/arguments.util.ts`) and an option that chooses a Zod schema, as the Rule above says.
- The text argument is `text`. A function whose only required argument is the text takes it bare or as one flat object. A function with no option takes only the bare text. A function with two or more required values takes one flat object.
- Every regular expression written here for caller text is linear. Prefer `indexOf`, `split` and character loops.
- No function mutates its input, and every array result is a separate array.
- A VAT number that `isTaxId` also knows has one rule, in `src/data/vat-rules.data.ts`, so the two checks agree.
- A country is in a format table only when a source for its format was read; the file names it.
- Each table is one file in `src/data/`, imported only by the function that needs it and the function that lists its countries. A table taken from elsewhere names its source and license at the top ([D-004](#d-004)).
- Every option is passed on each call; nothing a caller passes is stored between calls and there are no factories.
- Every export has one ordinary argument in `src/input-sweep.test.ts`, which calls it with awkward values on frozen input and accepts only a return.
- A choice about one function is a `@decision` line in that function's JSDoc ([Function documentation](../../../../CONTRIBUTING.md#function-documentation)), not a Rule here. A Rule and a `@decision` line are decided: only the Owner changes one.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ validate/D-001 · Format and character-class checks are this package</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-20, accepted by the Owner: "Groups 1 and 2". · more checks have joined the package since; its `FUNCTIONS.md` lists them all

**Source.** The Owner said: "Move all these validation related functions to a different package called validate", and chose "Groups 1 and 2" for what moves.

**Context.** The string package held three kinds of predicate: format validators such as `isEmail` and `isIban`, character-class and simple format checks such as `isAscii` and `isSlug`, and predicates that describe text, such as `isCamelCase` and `isBlank`.

**Decision.** The format validators and the character-class checks are `@sgx4u/validate-toolkit`, with `listPostalCodeCountries` and `listVatCountries`. The predicates that describe text stay in `@sgx4u/string-toolkit`.

**Options.**

- **Groups 1 and 2** — chosen: the format validators and the six character-class and simple format checks.
- **Group 1 only** — rejected: `isHexadecimal`, `isNumericString`, `isSlug`, `isAlpha`, `isAlphanumeric` and `isAscii` would stay in string.
- **All three groups** — rejected: the case checks and `isBlank` describe text and are not input validation.

**Consequences.**

- The package has 44 functions.
- See [string/D-007](../string/README.md#d-007) for the same decision from the string package's side.

<h3 id="d-002">⚖️ validate/D-002 · A Zod-backed check follows Zod's rules as they are</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-20, accepted by the Owner: "Zod's rules as they are".

**Source.** The Owner said: "use zod where it makes sense for example in email, URL, etc. In other places we can keep our own implementation", and chose "Zod's rules as they are".

**Context.** Zod's formats differ from hand-written ones. `z.email()` rejects an international address, `z.url()` accepts any protocol and any text the URL parser can read, `z.e164()` requires the `+`, and `z.hex()` accepts empty text.

**Decision.** Where Zod has the format, the check returns exactly what the Zod schema returns. An option Zod cannot express does not exist. Where Zod has no schema for the format, the check keeps its own rules.

**Options.**

- **Zod's rules as they are** — chosen: the check agrees with any Zod schema in the caller's application.
- **Zod only where the results match the earlier code** — rejected: email and URL would keep rules that differ from Zod's.
- **Zod first, then extra rules** — rejected: the check could reject what the caller's Zod schema accepts.

**Consequences.**

- `isEmail` takes no option. `isUrl` takes `requireHttp`, which is `z.httpUrl()`. `isUuid` takes `version` 1 through 8 or `"any"`. `isBase64` takes `urlSafe`. `isMacAddress` takes `delimiter`. `isHash` takes `algorithm` and `encoding`. `isIp` takes `version`.
- `isCuid2` and `isNanoId` take no length, and `isNanoId` takes no alphabet.
- `isMailtoUri` checks each address with `isEmail`, and `isDataUri` checks a Base64 payload with `isBase64`, so both follow Zod there.
- `isFqdn`, `isCreditCard` and `isIban` keep their own rules: Zod has no schema with the same meaning.

<h3 id="d-003">⚖️ validate/D-003 · Zod is a normal dependency, imported from zod/mini</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-20, accepted by the Owner: "Normal dependency, zod/mini".

**Source.** The Owner said: "In this validate package use zod as a 3rd party dependency", and chose "Normal dependency, zod/mini".

**Context.** Zod can be a dependency, installed with the package, or a peer dependency, installed by the caller. Zod ships a full build and `zod/mini`, whose functions a bundler can drop one by one.

**Decision.** `zod` is a `dependencies` entry with the `catalog:` version, and the code imports from `zod/mini`.

**Options.**

- **Normal dependency, zod/mini** — chosen: the package works after one install, and an application on the same Zod major version shares the copy.
- **Peer dependency** — rejected: the package would not work until the caller installs Zod.

**Consequences.**

- A caller who imports one Zod-backed check gets that schema's code and Zod's core, not all of Zod.
- The catalog entry is `zod: ^4.6.7`.

<h3 id="d-004">⚖️ validate/D-004 · Country and code tables ship with the package</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-21, accepted by the Owner: "Please update the functions as you listed." · it holds in the [`phone`](../phone/README.md), [`email`](../email/README.md) and [`password`](../password/README.md) packages too

**Source.** The Owner approved a list of additions that named checks for phone numbers, tax and national identity numbers, passports, license plates, country and currency codes, top-level domains and common passwords, after saying that "Even if we need a large data set that should not prevent us from adding an useful helper/utility function in the package."

**Context.** Such a check is only as good as its table, and the runtime does not have these tables or has another version of them on each machine.

**Decision.** The package carries the tables. Each is one file in `src/data/`, imported only by the function that needs it and the function that lists its countries, with its source and its license at the top.

**Options.**

- **Tables in the package, one file per check** — chosen: the answer is the same on every machine, and a bundler keeps a table only for a caller that imports its function.
- **Read `Intl` for country and currency codes** — rejected: the answer would change with the runtime, and `Intl` still names codes that are withdrawn.
- **`libphonenumber-js` and `stdnum` as dependencies** — rejected: Zod is the only dependency ([D-003](#d-003)), and both bring far more than a yes or no.

**Consequences.**

- `isPhoneNumber`, `isTaxId` and `isNationalId` follow the published rules at the date of the table. A country that changes its numbers needs a new version of the package.
- A check says that a number has a valid form, not that it was issued.

<h3 id="d-005">⚖️ validate/D-005 · A function can answer more than yes or no about a format the package knows</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-22, accepted by the Owner: "Go with the full set, leave the doubtful ones." · [D-003 of the toolkit](../../product.md#d-003) puts the telephone, email and password functions in packages of their own, where the rest of this decision holds

**Source.** The Owner accepted a list of additions that had `formatPhoneNumber`, `getEmailSuggestion`, `normalizeEmail` and `listPasswordIssues` in this package.

**Context.** A form that checks an email address, a telephone number or a password next has to show a correction, write the number in one way, find a second account or say which rule failed. Each needs the tables and rules of the check.

**Decision.** Such a function belongs here when it reads the same format as a check of this package and shares that check's rules or tables. It returns a value or `undefined`, and never an error message.

**Options.**

- **In this package** — chosen: the check and the function that builds on it cannot disagree, and the table ships once.
- **In the string package** — rejected: string would need the validation tables, or a dependency on this package.

**Consequences.**

- `formatPhoneNumber` accepts exactly what `isPhoneNumber` accepts, and `listPasswordIssues` returns an empty list exactly when `isStrongPassword` gives `true`.
- `getEmailSuggestion` and `normalizeEmail` read a table of mail providers, which needs a new version of the package when a provider changes.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ✅ **Q-001 — Which functions are in this package?** Raised 2026-12-20. Answered by [D-001](#d-001): the format validators and the character-class checks.
- ✅ **Q-002 — Whose rules does a check follow when Zod has the format?** Raised 2026-12-20. Answered by [D-002](#d-002): Zod's, as they are.
- ✅ **Q-003 — How is Zod installed?** Raised 2026-12-20. Answered by [D-003](#d-003): as a normal dependency, imported from `zod/mini`.
- ✅ **Q-004 — May the package ship data that comes from sources with terms of their own?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Yes, with the source and its terms in each data file. The postal-code shapes are Google's, under CC BY 4.0, with credit in the package README. The Maestro, Mir and RuPay card prefixes and Discover `6590`–`6599` are stated only by a Wikipedia article (CC BY-SA 4.0): the file takes the number ranges, which are facts, and no text of the article. A range is replaced by the scheme's own document when one is found.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

No tasks yet.

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/validate`](../../../project/validate/README.md) that describe this module
