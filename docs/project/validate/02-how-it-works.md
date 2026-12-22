<div align="center">
<h1 align="center">⚙️ How It Works ⚙️</h1>

<h3 align="center">The rules every check in `@sgx4u/validate-toolkit` follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [A check answers true or false](#answers)
- [The types are the contract](#types)
- [The checks that follow Zod](#zod)
- [The checks with their own rules](#own-rules)
- [How you pass arguments](#arguments)
- [What you can import](#import)

<br />

<h2 id="answers">🚦 A check answers true or false</h2>

Every check takes text and returns `true` or `false`. No function throws, and no function changes what you pass in. Text that is not in the format gives `false`. `getCreditCardBrand` returns a brand or `undefined`. `getParcelCarrier` returns a carrier or `undefined`. `getPasswordStrength` returns a score from 0 to 4, a guess estimate and reason codes; a high score is not a promise that the password is safe. `formatPhoneNumber` writes an accepted number, `getEmailSuggestion` and `normalizeEmail` return text or `undefined`, and `listPasswordIssues` returns the rules that fail.

```ts
import { isEmail, isIban, isUuid } from "@sgx4u/validate-toolkit";

isEmail("user@example.com");
// true

isEmail("not an email");
// false

isIban("GB82 WEST 1234 5698 7654 32");
// true

isUuid("550e8400-e29b-41d4-a716-446655440000");
// true
```

A check reads the text only. `isEmail` does not ask whether the mailbox exists, `isIban` does not ask the bank, and `isJwt` does not verify the signature.

Empty text gives `false` in most checks. It gives `true` in `isBase64` and `isHexadecimal`, because empty text is the encoding of no bytes and holds no character outside the alphabet.

<br />

<h2 id="types">📐 The types are the contract</h2>

A function takes what its types say and returns the plain result. TypeScript tells you about a wrong call; the function does not check a typed argument at run time. One place a function looks at the kind of a value is the bare form of a call, where you pass the text without an arguments object. The other is an option that chooses a Zod schema (`version` of `isUuid`, `delimiter` of `isMacAddress`, `algorithm` and `encoding` of `isHash`): a value that names no schema gives `false`, because building a schema Zod does not have would throw.

If your data is not a string yet, such as a field of parsed JSON, check that first.

<br />

<h2 id="zod">🧬 The checks that follow Zod</h2>

A [Zod-backed check](../../glossary.md#validate-words) returns exactly what the matching Zod schema returns. It adds no rule and removes none.

| Check           | Zod schema                    |
| --------------- | ----------------------------- |
| `isEmail`       | `z.email()`                   |
| `isUrl`         | `z.url()`, `z.httpUrl()`      |
| `isUuid`        | `z.uuid()`                    |
| `isUlid`        | `z.ulid()`                    |
| `isCuid`        | `z.cuid()`                    |
| `isCuid2`       | `z.cuid2()`                   |
| `isNanoId`      | `z.nanoid()`                  |
| `isIp`          | `z.ipv4()`, `z.ipv6()`        |
| `isIpRange`     | `z.cidrv4()`, `z.cidrv6()`    |
| `isMacAddress`  | `z.mac()`                     |
| `isBase64`      | `z.base64()`, `z.base64url()` |
| `isJwt`         | `z.jwt()`                     |
| `isE164`        | `z.e164()`                    |
| `isHash`        | `z.hash()`                    |
| `isHexadecimal` | `z.hex()`                     |
| `isKsuid`       | `z.ksuid()`                   |
| `isXid`         | `z.xid()`                     |
| `isEmoji`       | `z.emoji()`                   |
| `isIsoDate`     | `z.iso.date()`                |
| `isIsoTime`     | `z.iso.time()`                |
| `isIsoDateTime` | `z.iso.datetime()`            |
| `isIsoDuration` | `z.iso.duration()`            |

Some of Zod's rules are worth knowing before you rely on them:

- `isEmail` accepts ASCII addresses only. `user@münchen.de` gives `false`.
- `isUrl` accepts any protocol and any text the platform URL parser can read, so `mailto:user@example.com` and `http://localhost:3000` give `true`. Pass `requireHttp: true` for a web address: `http` or `https` with a domain name.
- `isE164` needs the leading `+`.
- `isMacAddress` wants one letter case, and a colon unless you pass another `delimiter`.
- `isBase64` wants `=` padding. Pass `urlSafe: true` for the URL-safe alphabet, which has none.
- `isCuid2` accepts any length, and `isNanoId` accepts the default 21 characters only.
- `isIsoDateTime` needs a trailing `Z` unless you pass `offset` or `local`. `isIsoTime` and `isIsoDateTime` take `precision` when you need Zod's tighter forms.
- `isEmoji` follows Zod, which accepts a single emoji and also two emoji in a row.

```ts
import { isBase64, isUrl, isUuid } from "@sgx4u/validate-toolkit";

isUrl("mailto:user@example.com");
// true

isUrl({ text: "mailto:user@example.com", requireHttp: true });
// false

isUuid({ text: "550e8400-e29b-41d4-a716-446655440000", version: 7 });
// false

isBase64({ text: "YQ", urlSafe: true });
// true
```

Zod is installed with the package. The code imports each schema by name from `zod/mini` and builds it on the first call, so importing one check does not pull in the others.

<br />

<h2 id="own-rules">📏 The checks with their own rules</h2>

Zod has no schema for the other formats, so each of those checks follows the rules in its JSDoc. Your editor shows them on hover.

- **Check digits.** `isCreditCard`, `isLuhn`, `isIban`, `isIsbn`, `isIssn`, `isEan`, `isGtin`, `isImei`, `isIsin`, `isCusip`, `isSedol`, `isLei` and `isAbaRoutingNumber` compute the check digit, so a mistyped digit gives `false`. `isVin` checks the VIN check digit where it is mandatory. `isTrackingNumber` checks a parcel tracking number, and `getParcelCarrier` names its carrier. `isTaxId` and `isNationalId` do the same for a country whose numbers have one.
- **Card brand, expiry, public address and range.** `getCreditCardBrand` names a brand from the issuer prefix, including while the number is typed. `isCardExpiry` reports whether a card expiry month has not passed. `isPublicIp` is true only for a globally reachable address; resolve a hostname first and connect to the checked address. `isIpInRange` reports whether an address sits in a CIDR range.
- **Country formats.** `isPostalCode`, `isTaxId`, `isNationalId`, `isPassportNumber`, `isLicensePlate` and `isBankCode` take a `country`. `isPhoneNumber` takes an optional `country`, and without it accepts only a `+` number. `isVat` reads the country prefix. Each list function returns the countries that check knows. `isCountryCode` and `isCurrencyCode` use shipped ISO tables, so the answer is the same on every runtime.
- **Telephone plans.** `isE164` checks the E.164 shape. `isPhoneNumber` checks a number against the numbering plan of a country, including the trunk prefix and common punctuation. `formatPhoneNumber` writes an accepted number in E.164, international or national form.
- **Names on a network.** `isFqdn` checks a hostname, with options for international names, underscores and a wildcard label. `isTopLevelDomain` checks one IANA label. `isPort`, `isMimeType`, `isDataUri` and `isMailtoUri` check their formats.
- **Addresses and tags.** `isEthereumAddress` checks the `0x` shape. `isBitcoinAddress` checks a mainnet address. `isLanguageTag` checks a well-formed BCP 47 tag. `isJson` checks that `JSON.parse` can read the text.
- **Colors and places.** `isHexColor`, `isRgbColor` and `isHslColor` check CSS colors. `isLatLong` checks a `latitude, longitude` pair.
- **Characters.** `isAscii`, `isAlpha`, `isAlphanumeric`, `isNumericString`, `isBase32` and `isSlug` check which characters a text holds.
- **Policy.** `isStrongPassword` checks a text against the minimum length and character kinds you pass. `listPasswordIssues` lists the rules that fail. `isCommonPassword` checks the SecLists common-password list, ignoring ASCII case. `getPasswordStrength` estimates guessability by the zxcvbn method and does not treat a high score as a promise that the password is safe.
- **Mail and redirects.** `getEmailSuggestion` finds one typing slip in the domain of a large mail provider, and stays silent when the domain can belong to someone else. `normalizeEmail` writes one form for all spellings of a mailbox, so a second account of the same person is easy to find; keep sending mail to the address as it was typed. `isDisposableEmail` checks a throwaway mail domain, `isRoleEmail` a role or shared mailbox, and `isFreeEmailProvider` a free consumer mailbox. `isSafeRedirectUrl` reports whether a `?next=` value stays on your site or an allowed one.
- **Names.** `isFileName` checks that text can be one file name on Windows, macOS, Linux, or all three. `isSafeRelativePath` checks that a relative path cannot leave the folder it is joined to; resolve the joined path afterwards, because the check does not follow symbolic links. `isReservedUsername` checks a username or subdomain that should be kept from sign-up.

```ts
import { isCreditCard, isPostalCode, isVat } from "@sgx4u/validate-toolkit";

isCreditCard("4242 4242 4242 4242");
// true

isPostalCode({ text: "10001", country: "US" });
// true

isVat("not a vat number");
// false
```

<br />

<h2 id="arguments">🧾 How you pass arguments</h2>

- A check whose only required argument is the text takes the bare string, or one flat object when you pass an option.
- A check with no option takes only the bare string.
- A check with two required values, such as `isHash`, `isPostalCode` and `isTaxId`, takes one flat object.

```ts
import { isHash, isIp } from "@sgx4u/validate-toolkit";

isIp("::1");
// true

isIp({ text: "::1", version: 4 });
// false

isHash({ text: "d41d8cd98f00b204e9800998ecf8427e", algorithm: "md5" });
// true
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/validate-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. Every function is listed in the [Functions section of the package README](../../../packages/validate/README.md#functions); the JSDoc above each one documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md"><b>← Previous: What it is</b></a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
