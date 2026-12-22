<div align="center">
<h1 align="center">✅ What @sgx4u/validate-toolkit Is ✅</h1>

<h3 align="center">Format checks for text: email, URL, UUID, IP address, IBAN, card number, postal code and more, with Zod's rules where Zod has the format.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/validate-toolkit` is a set of 98 functions that each answer one question about a text: is this an email address, a URL, a UUID, an IP address, an IBAN, a card number, a postal code, a telephone number, a tax number? Every [format check](../../glossary.md#validate-words) returns `true` or `false`. A few functions answer more than yes or no: `getCreditCardBrand` names a card brand, `getParcelCarrier` names a parcel carrier, `getPasswordStrength` estimates how guessable a password is, `formatPhoneNumber` writes a telephone number, `getEmailSuggestion` corrects a mistyped mail provider, `normalizeEmail` writes one form for all spellings of a mailbox, and `listPasswordIssues` lists the rules a password fails. The package never throws and never changes what you give it. Where [Zod](https://zod.dev) has the format, the check gives Zod's answer, so it agrees with the schemas in your application.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Check which characters a text is made of: ASCII, letters, letters and digits, a number, hexadecimal, Base32, Base64, a slug, a file name, a relative path that stays in its folder, a reserved username, JSON and emoji
- Check an email address, a URL, a `mailto:` or `data:` URL, a hostname, a top-level domain, an IP address, a CIDR range, whether an address sits in a range, whether an address is globally reachable, a port, a MAC address and a media type
- Suggest a correction for a mistyped mail provider, write one form for all spellings of a mailbox, check a throwaway mail domain, a role mailbox and a free consumer mail provider, and check that a redirect stays on your site
- Check a UUID, ULID, CUID, CUID2, NanoID, KSUID, XID, MongoDB ObjectId, JSON Web Token, digest and semantic version
- Check a card number, a Luhn number, an IBAN, a BIC, a VAT number, an ISBN, an ISSN, an EAN, a GTIN, a VIN, an ISIN, a CUSIP, a SEDOL, a LEI, an IMEI, an ABA routing number, a national bank code, a postal code, a tax number, a national identity number, a passport number, a license plate, a parcel tracking number, a country code and a currency code
- Name the brand of a card number, also while it is typed, name the carrier of a parcel tracking number, check a card security code and check a card expiry date
- Check an Ethereum address and a Bitcoin mainnet address
- Check an E.164 telephone number, a telephone number against a country's plan, write that number in E.164, international or national form, a latitude and longitude pair, a hex, `rgb()` or `hsl()` color, a language tag, an ISO 8601 date or time, a password against a policy, the rules that policy finds missing, whether a password is on the common-password list, and how guessable a password is
- List the countries the postal-code, VAT, telephone, tax, identity, passport, license-plate and bank-code checks know

Each area has its own list in the [Functions section of the package README](../../../packages/validate/README.md#functions).

<br />

<h2 id="when-to-use-it">🧭 When to use it, and when to use Zod</h2>

Use a check from this package when you hold one text and want a yes or no: a form field as the user types, a filter over a list, a guard at the top of a function.

Use a Zod schema when you validate a whole object, need the parsed and typed value back, or need an error message for each field. The two agree: `isEmail(text)` is `true` exactly when `z.email()` accepts the same text.

Some formats have no Zod schema, such as an IBAN, a BIC, a VAT number, an ISBN, a postal code, a tax number, a telephone number of one country, a country code or a Bitcoin address. For those, this package has its own check, and you can use it inside a Zod schema with `refine`.

<br />

<h2 id="design">🚧 What it is built on</h2>

- It uses Zod, from `zod/mini`, for the formats Zod has. Zod is installed with the package. See [How it works](./02-how-it-works.md#zod).
- It trusts your types. A function takes what its types say, and TypeScript reports a wrong call. See [How it works](./02-how-it-works.md#types).
- It checks the shape of the text. It does not ask a mail server, a bank or a registry whether the thing exists.
- Every option goes on the call.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
