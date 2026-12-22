<div align="center">
<h1 align="center">⚙️ @sgx4u/validate-toolkit ⚙️</h1>

<h3 align="center">Format checks for text: email, URL, UUID, IP address, IBAN, card number, postal code and more, with Zod's rules where Zod has the format.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/validate-toolkit` is 98 functions that answer questions about a text: is it an email address, a URL, a UUID, an IBAN, a card number, a postal code, a telephone number, a tax number, and so on. Most checks return `true` or `false`. A few functions answer more than yes or no: `getCreditCardBrand` names a card brand, `getParcelCarrier` names a parcel carrier, `getPasswordStrength` estimates how guessable a password is, `formatPhoneNumber` writes a telephone number, `getEmailSuggestion` corrects a mistyped mail provider, `normalizeEmail` writes one form for all spellings of a mailbox, and `listPasswordIssues` lists the rules a password fails. No function throws. Every function is a named export of one entry point, so a bundler keeps only the ones you import.

Where [Zod](https://zod.dev) has the format, the check gives the answer Zod gives, so it agrees with a Zod schema in the same application. The other checks are written here. Zod is the only dependency.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/validate-toolkit       # pnpm
npm install @sgx4u/validate-toolkit    # npm
yarn add @sgx4u/validate-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import { isEmail, isIban, isUrl, isUuid } from "@sgx4u/validate-toolkit";

isEmail("user@example.com");
// true

isUrl({ text: "ftp://example.com", requireHttp: true });
// false

isUuid({ text: "550e8400-e29b-41d4-a716-446655440000", version: 4 });
// true

isIban("GB82 WEST 1234 5698 7654 32");
// true
```

<br />

<h2 id="conventions">📏 Conventions</h2>

How it behaves:

- **Nothing throws.** A check returns `true` or `false`. Text that is not in the format gives `false`, and so does empty text in most checks. The list functions return a separate array on each call. `getCreditCardBrand` returns a brand or `undefined`. `getParcelCarrier` returns a carrier or `undefined`. `getPasswordStrength` returns a score, a guess estimate and reason codes. `formatPhoneNumber`, `getEmailSuggestion` and `normalizeEmail` return text or `undefined`. `listPasswordIssues` returns the rules that fail, or `[]`.
- **The types are the contract.** A function does not check a typed argument's type at run time. One place a function looks at the kind of a value is the bare form of a call, where the text is passed without an arguments object. The other is an option that chooses a Zod schema (`version` of `isUuid`, `delimiter` of `isMacAddress`, `algorithm` and `encoding` of `isHash`): a value that names no schema gives `false`, because building a schema Zod does not have would throw.
- **Zod's rules where Zod has the format.** These checks return what the matching Zod schema returns: `isEmail`, `isUrl`, `isUuid`, `isUlid`, `isCuid`, `isCuid2`, `isNanoId`, `isKsuid`, `isXid`, `isEmoji`, `isIp`, `isIpRange`, `isMacAddress`, `isBase64`, `isJwt`, `isE164`, `isHash`, `isHexadecimal`, `isIsoDate`, `isIsoTime`, `isIsoDateTime` and `isIsoDuration`. Each one's JSDoc names the schema and states its rules. The other checks follow the rules in their own JSDoc.
- **Shape, not existence.** A check reads the text only. It does not look up a domain, call a bank or verify a signature.
- **Large tables only where they are used.** `isPhoneNumber` brings about 28 kB (compressed) of number plans, `formatPhoneNumber` also brings the format rules, `isCommonPassword` and `getPasswordStrength` about 35 kB of passwords, `isDisposableEmail` about 60 kB of throwaway domains, `isTaxId` about 11 kB and `isNationalId` about 10 kB of rules. A bundler leaves them out unless you import those functions.
- **Options on each call.** Every option is passed on each call. Nothing is stored between calls, and there are no factories.
- **Argument shape.** A function whose only required argument is the text takes the bare string or one flat object. With two or more required values it takes one flat object. A function with no option at all takes only the bare string.
- **Nothing is mutated.** No function changes its input.

```ts
isEmail("");
// false

isUuid("not a uuid");
// false

isIp("127.0.0.1");
// true
isIp({ text: "127.0.0.1", version: 6 });
// false
```

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/FUNCTIONS.md) lists all 98 functions in one table; `pnpm functions` writes it and these lines.

<h3 id="text-and-characters">Text and characters</h3>

Ask which characters a text is made of.

- [`isAscii`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-ascii/is-ascii.ts) — Reports whether every code unit of the text is in the range 0 through 127.
- [`isAlpha`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-alpha/is-alpha.ts) — Reports whether every grapheme in the text is a letter.
- [`isAlphanumeric`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-alphanumeric/is-alphanumeric.ts) — Reports whether every grapheme in the text is a letter or a decimal digit.
- [`isNumericString`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-numeric-string/is-numeric-string.ts) — Reports whether the text is an ASCII number.
- [`isHexadecimal`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-hexadecimal/is-hexadecimal.ts) — Reports whether text is hexadecimal digits, by the rules of Zod's `hex`.
- [`isBase32`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-base32/is-base32.ts) — Reports whether the text is RFC 4648 Base32.
- [`isBase64`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-base64/is-base64.ts) — Reports whether text is Base64, by the rules of Zod's `base64` and `base64url`.
- [`isSlug`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-slug/is-slug.ts) — Reports whether the text is a slug.
- [`isFileName`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-file-name/is-file-name.ts) — Reports whether text can be one file name.
- [`isSafeRelativePath`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-safe-relative-path/is-safe-relative-path.ts) — Reports whether text is a relative path that cannot leave the folder it is joined to.
- [`isReservedUsername`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-reserved-username/is-reserved-username.ts) — Reports whether a username or subdomain should be kept from sign-up.
- [`isJson`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-json/is-json.ts) — Reports whether text is JSON.
- [`isEmoji`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-emoji/is-emoji.ts) — Reports whether text is emoji, by the rules of Zod's `emoji`.

<h3 id="internet">Internet</h3>

Check addresses and names used on a network.

- [`isEmail`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-email/is-email.ts) — Reports whether text is an email address, by the rules of Zod's `email`.
- [`getEmailSuggestion`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/get-email-suggestion/get-email-suggestion.ts) — Suggests the address someone meant when its mail provider is mistyped.
- [`normalizeEmail`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/normalize-email/normalize-email.ts) — Writes one form of an email address for all spellings of its mailbox.
- [`isDisposableEmail`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-disposable-email/is-disposable-email.ts) — Reports whether the domain of an email address is a throwaway mail service.
- [`isRoleEmail`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-role-email/is-role-email.ts) — Reports whether an email address names a role or a shared mailbox.
- [`isFreeEmailProvider`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-free-email-provider/is-free-email-provider.ts) — Reports whether an email address uses a free consumer mailbox provider.
- [`isUrl`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-url/is-url.ts) — Reports whether text is a URL, by the rules of Zod's `url`.
- [`isSafeRedirectUrl`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-safe-redirect-url/is-safe-redirect-url.ts) — Reports whether a redirect target stays on your own site.
- [`isMailtoUri`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-mailto-uri/is-mailto-uri.ts) — Reports whether text is a `mailto:` URL with an address-shaped path.
- [`isDataUri`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-data-uri/is-data-uri.ts) — Reports whether the text is a `data:` URL.
- [`isFqdn`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-fqdn/is-fqdn.ts) — Reports whether text is a hostname, not a full URL.
- [`isIp`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-ip/is-ip.ts) — Reports whether text is an IPv4 or IPv6 address, by the rules of Zod's `ipv4` and `ipv6`.
- [`isIpRange`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-ip-range/is-ip-range.ts) — Reports whether text is CIDR notation, by the rules of Zod's `cidrv4` and `cidrv6`.
- [`isIpInRange`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-ip-in-range/is-ip-in-range.ts) — Reports whether an IP address sits in a CIDR range, or in any of several.
- [`isPublicIp`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-public-ip/is-public-ip.ts) — Reports whether text is a globally reachable IPv4 or IPv6 address.
- [`isPort`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-port/is-port.ts) — Reports whether the text is a TCP or UDP port as a digit string.
- [`isMacAddress`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-mac-address/is-mac-address.ts) — Reports whether text is a 48-bit MAC address, by the rules of Zod's `mac`.
- [`isMimeType`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-mime-type/is-mime-type.ts) — Reports whether the text is a media type of `type/subtype`.
- [`isTopLevelDomain`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-top-level-domain/is-top-level-domain.ts) — Reports whether text is an IANA top-level domain.

<h3 id="identifiers">Identifiers</h3>

Check generated identifiers, tokens and versions.

- [`isUuid`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-uuid/is-uuid.ts) — Reports whether text is an RFC 9562 UUID, by the rules of Zod's `uuid`.
- [`isUlid`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-ulid/is-ulid.ts) — Reports whether text is a ULID, by the rules of Zod's `ulid`.
- [`isCuid`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-cuid/is-cuid.ts) — Reports whether text is a CUID, by the rules of Zod's `cuid`.
- [`isCuid2`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-cuid2/is-cuid2.ts) — Reports whether text is a CUID2, by the rules of Zod's `cuid2`.
- [`isNanoId`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-nano-id/is-nano-id.ts) — Reports whether text is a NanoID, by the rules of Zod's `nanoid`.
- [`isMongoObjectId`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-mongo-object-id/is-mongo-object-id.ts) — Reports whether the text is a MongoDB ObjectId.
- [`isJwt`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-jwt/is-jwt.ts) — Reports whether text has the shape of a JSON Web Token, by the rules of Zod's `jwt`.
- [`isHash`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-hash/is-hash.ts) — Reports whether text is a digest of `algorithm`, by the rules of Zod's `hash`.
- [`isSemVer`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-sem-ver/is-sem-ver.ts) — Reports whether the text is a Semantic Versioning 2.0.0 version.
- [`isKsuid`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-ksuid/is-ksuid.ts) — Reports whether text is a KSUID, by the rules of Zod's `ksuid`.
- [`isXid`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-xid/is-xid.ts) — Reports whether text is an XID, by the rules of Zod's `xid`.

<h3 id="money-and-codes">Money and codes</h3>

Check numbers that carry a check digit or a country format.

- [`isCreditCard`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-credit-card/is-credit-card.ts) — Reports whether text is a payment-card number.
- [`getCreditCardBrand`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/get-credit-card-brand/get-credit-card-brand.ts) — Names the brand of a payment-card number, including while it is typed.
- [`getParcelCarrier`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/get-parcel-carrier/get-parcel-carrier.ts) — Names the carrier of a parcel tracking number.
- [`isCardSecurityCode`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-card-security-code/is-card-security-code.ts) — Reports whether text is a card security code.
- [`isCardExpiry`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-card-expiry/is-card-expiry.ts) — Reports whether text is a card expiry date that has not passed.
- [`isLuhn`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-luhn/is-luhn.ts) — Reports whether text passes the Luhn check.
- [`isIban`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-iban/is-iban.ts) — Reports whether text is an IBAN.
- [`isBic`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-bic/is-bic.ts) — Reports whether text is a BIC, also called a SWIFT code.
- [`isVat`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-vat/is-vat.ts) — Reports whether text is a VAT number for a known prefix.
- [`listVatCountries`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/list-vat-countries/list-vat-countries.ts) — Lists the VAT prefixes `isVat` knows.
- [`isIsbn`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-isbn/is-isbn.ts) — Reports whether text is an ISBN-10 or ISBN-13.
- [`isIssn`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-issn/is-issn.ts) — Reports whether text is an ISSN.
- [`isEan`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-ean/is-ean.ts) — Reports whether text is an EAN-8 or EAN-13 code.
- [`isGtin`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-gtin/is-gtin.ts) — Reports whether text is a GTIN-8, GTIN-12, GTIN-13 or GTIN-14.
- [`isVin`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-vin/is-vin.ts) — Reports whether text is a 17-character vehicle identification number.
- [`isTrackingNumber`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-tracking-number/is-tracking-number.ts) — Reports whether text is a parcel tracking number.
- [`isPostalCode`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-postal-code/is-postal-code.ts) — Reports whether text matches the postal-code shape for `country`.
- [`listPostalCodeCountries`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/list-postal-code-countries/list-postal-code-countries.ts) — Lists the countries `isPostalCode` knows.
- [`isCurrencyCode`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-currency-code/is-currency-code.ts) — Reports whether text is an ISO 4217 currency code.
- [`isCountryCode`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-country-code/is-country-code.ts) — Reports whether text is an ISO 3166-1 country code.
- [`isImei`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-imei/is-imei.ts) — Reports whether text is an IMEI.
- [`isIsin`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-isin/is-isin.ts) — Reports whether text is an ISIN.
- [`isCusip`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-cusip/is-cusip.ts) — Reports whether text is a CUSIP.
- [`isSedol`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-sedol/is-sedol.ts) — Reports whether text is a SEDOL.
- [`isLei`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-lei/is-lei.ts) — Reports whether text is a Legal Entity Identifier.
- [`isAbaRoutingNumber`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-aba-routing-number/is-aba-routing-number.ts) — Reports whether text is an ABA routing number.
- [`isBankCode`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-bank-code/is-bank-code.ts) — Reports whether text is a national bank code for `country`.
- [`listBankCodeCountries`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/list-bank-code-countries/list-bank-code-countries.ts) — Lists the countries `isBankCode` knows.
- [`isEthereumAddress`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-ethereum-address/is-ethereum-address.ts) — Reports whether text has the shape of an Ethereum address.
- [`isBitcoinAddress`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-bitcoin-address/is-bitcoin-address.ts) — Reports whether text is a Bitcoin mainnet address.
- [`isTaxId`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-tax-id/is-tax-id.ts) — Reports whether text is a tax identification number for `country`.
- [`listTaxIdCountries`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/list-tax-id-countries/list-tax-id-countries.ts) — Lists the countries `isTaxId` knows.
- [`isNationalId`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-national-id/is-national-id.ts) — Reports whether text is a national identity number for `country`.
- [`listNationalIdCountries`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/list-national-id-countries/list-national-id-countries.ts) — Lists the countries `isNationalId` knows.
- [`isPassportNumber`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-passport-number/is-passport-number.ts) — Reports whether text matches the passport-number shape for `country`.
- [`listPassportNumberCountries`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/list-passport-number-countries/list-passport-number-countries.ts) — Lists the countries `isPassportNumber` knows.
- [`isLicensePlate`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-license-plate/is-license-plate.ts) — Reports whether text matches the license-plate shape for `country`.
- [`listLicensePlateCountries`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/list-license-plate-countries/list-license-plate-countries.ts) — Lists the countries `isLicensePlate` knows.

<h3 id="phone-place-color-and-password">Phone, place, color and password</h3>

Check a telephone number, a coordinate pair, a CSS color and a password policy.

- [`isE164`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-e164/is-e164.ts) — Reports whether text is an E.164 telephone number, by the rules of Zod's `e164`.
- [`isPhoneNumber`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-phone-number/is-phone-number.ts) — Reports whether text is a telephone number in a country's numbering plan.
- [`formatPhoneNumber`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/format-phone-number/format-phone-number.ts) — Writes a telephone number in E.164, international or national form.
- [`listPhoneNumberCountries`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/list-phone-number-countries/list-phone-number-countries.ts) — Lists the countries `isPhoneNumber` knows.
- [`isLatLong`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-lat-long/is-lat-long.ts) — Reports whether the text is a `latitude, longitude` pair.
- [`isHexColor`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-hex-color/is-hex-color.ts) — Reports whether the text is a hexadecimal color.
- [`isRgbColor`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-rgb-color/is-rgb-color.ts) — Reports whether the text is a CSS Color Level 4 `rgb()` or `rgba()` color.
- [`isHslColor`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-hsl-color/is-hsl-color.ts) — Reports whether the text is a CSS Color Level 4 `hsl()` or `hsla()` color.
- [`isStrongPassword`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-strong-password/is-strong-password.ts) — Reports whether the text meets a password policy.
- [`listPasswordIssues`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/list-password-issues/list-password-issues.ts) — Lists the password-policy rules the text fails.
- [`isCommonPassword`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-common-password/is-common-password.ts) — Reports whether text is one of the most common passwords.
- [`getPasswordStrength`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/get-password-strength/get-password-strength.ts) — Estimates how many guesses a password takes.
- [`isLanguageTag`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-language-tag/is-language-tag.ts) — Reports whether text is a well-formed BCP 47 language tag.

<h3 id="dates-and-times">Dates and times</h3>

Check ISO 8601 dates, times, date-times and durations.

- [`isIsoDate`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-iso-date/is-iso-date.ts) — Reports whether text is an ISO 8601 calendar date, by the rules of Zod's `iso.date`.
- [`isIsoTime`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-iso-time/is-iso-time.ts) — Reports whether text is an ISO 8601 time of day, by the rules of Zod's `iso.time`.
- [`isIsoDateTime`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-iso-date-time/is-iso-date-time.ts) — Reports whether text is an ISO 8601 date and time, by the rules of Zod's `iso.datetime`.
- [`isIsoDuration`](https://github.com/sgx4u/toolkit/blob/release/validate-toolkit/v1/packages/validate/src/is-iso-duration/is-iso-duration.ts) — Reports whether text is an ISO 8601 duration, by the rules of Zod's `iso.duration`.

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
