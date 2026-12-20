# Function reference

Every function `@sgx4u/validate-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                                    | What it does                                                                              |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| [`isAlpha`](./src/is-alpha/is-alpha.ts)                                                     | Reports whether every grapheme in the text is a letter.                                   |
| [`isAlphanumeric`](./src/is-alphanumeric/is-alphanumeric.ts)                                | Reports whether every grapheme in the text is a letter or a decimal digit.                |
| [`isAscii`](./src/is-ascii/is-ascii.ts)                                                     | Reports whether every code unit of the text is in the range 0 through 127.                |
| [`isBase32`](./src/is-base32/is-base32.ts)                                                  | Reports whether the text is RFC 4648 Base32.                                              |
| [`isBase64`](./src/is-base64/is-base64.ts)                                                  | Reports whether text is Base64, by the rules of Zod's `base64` and `base64url`.           |
| [`isBic`](./src/is-bic/is-bic.ts)                                                           | Reports whether text is a BIC, also called a SWIFT code.                                  |
| [`isCreditCard`](./src/is-credit-card/is-credit-card.ts)                                    | Reports whether text is a payment-card number.                                            |
| [`isCuid`](./src/is-cuid/is-cuid.ts)                                                        | Reports whether text is a CUID, by the rules of Zod's `cuid`.                             |
| [`isCuid2`](./src/is-cuid2/is-cuid2.ts)                                                     | Reports whether text is a CUID2, by the rules of Zod's `cuid2`.                           |
| [`isDataUri`](./src/is-data-uri/is-data-uri.ts)                                             | Reports whether the text is a `data:` URL.                                                |
| [`isE164`](./src/is-e164/is-e164.ts)                                                        | Reports whether text is an E.164 telephone number, by the rules of Zod's `e164`.          |
| [`isEan`](./src/is-ean/is-ean.ts)                                                           | Reports whether text is an EAN-8 or EAN-13 code.                                          |
| [`isEmail`](./src/is-email/is-email.ts)                                                     | Reports whether text is an email address, by the rules of Zod's `email`.                  |
| [`isFqdn`](./src/is-fqdn/is-fqdn.ts)                                                        | Reports whether text is a hostname, not a full URL.                                       |
| [`isHash`](./src/is-hash/is-hash.ts)                                                        | Reports whether text is a digest of `algorithm`, by the rules of Zod's `hash`.            |
| [`isHexColor`](./src/is-hex-color/is-hex-color.ts)                                          | Reports whether the text is a hexadecimal color.                                          |
| [`isHexadecimal`](./src/is-hexadecimal/is-hexadecimal.ts)                                   | Reports whether text is hexadecimal digits, by the rules of Zod's `hex`.                  |
| [`isHslColor`](./src/is-hsl-color/is-hsl-color.ts)                                          | Reports whether the text is a CSS Color Level 4 `hsl()` or `hsla()` color.                |
| [`isIban`](./src/is-iban/is-iban.ts)                                                        | Reports whether text is an IBAN.                                                          |
| [`isIp`](./src/is-ip/is-ip.ts)                                                              | Reports whether text is an IPv4 or IPv6 address, by the rules of Zod's `ipv4` and `ipv6`. |
| [`isIpRange`](./src/is-ip-range/is-ip-range.ts)                                             | Reports whether text is CIDR notation, by the rules of Zod's `cidrv4` and `cidrv6`.       |
| [`isIsbn`](./src/is-isbn/is-isbn.ts)                                                        | Reports whether text is an ISBN-10 or ISBN-13.                                            |
| [`isIssn`](./src/is-issn/is-issn.ts)                                                        | Reports whether text is an ISSN.                                                          |
| [`isJwt`](./src/is-jwt/is-jwt.ts)                                                           | Reports whether text has the shape of a JSON Web Token, by the rules of Zod's `jwt`.      |
| [`isLatLong`](./src/is-lat-long/is-lat-long.ts)                                             | Reports whether the text is a `latitude, longitude` pair.                                 |
| [`isLuhn`](./src/is-luhn/is-luhn.ts)                                                        | Reports whether text passes the Luhn check.                                               |
| [`isMacAddress`](./src/is-mac-address/is-mac-address.ts)                                    | Reports whether text is a 48-bit MAC address, by the rules of Zod's `mac`.                |
| [`isMailtoUri`](./src/is-mailto-uri/is-mailto-uri.ts)                                       | Reports whether text is a `mailto:` URL with an address-shaped path.                      |
| [`isMimeType`](./src/is-mime-type/is-mime-type.ts)                                          | Reports whether the text is a media type of `type/subtype`.                               |
| [`isMongoObjectId`](./src/is-mongo-object-id/is-mongo-object-id.ts)                         | Reports whether the text is a MongoDB ObjectId.                                           |
| [`isNanoId`](./src/is-nano-id/is-nano-id.ts)                                                | Reports whether text is a NanoID, by the rules of Zod's `nanoid`.                         |
| [`isNumericString`](./src/is-numeric-string/is-numeric-string.ts)                           | Reports whether the text is an ASCII number.                                              |
| [`isPort`](./src/is-port/is-port.ts)                                                        | Reports whether the text is a TCP or UDP port as a digit string.                          |
| [`isPostalCode`](./src/is-postal-code/is-postal-code.ts)                                    | Reports whether text matches the postal-code shape for `country`.                         |
| [`isRgbColor`](./src/is-rgb-color/is-rgb-color.ts)                                          | Reports whether the text is a CSS Color Level 4 `rgb()` or `rgba()` color.                |
| [`isSemVer`](./src/is-sem-ver/is-sem-ver.ts)                                                | Reports whether the text is a Semantic Versioning 2.0.0 version.                          |
| [`isSlug`](./src/is-slug/is-slug.ts)                                                        | Reports whether the text is a slug.                                                       |
| [`isStrongPassword`](./src/is-strong-password/is-strong-password.ts)                        | Reports whether the text meets a password policy.                                         |
| [`isUlid`](./src/is-ulid/is-ulid.ts)                                                        | Reports whether text is a ULID, by the rules of Zod's `ulid`.                             |
| [`isUrl`](./src/is-url/is-url.ts)                                                           | Reports whether text is a URL, by the rules of Zod's `url`.                               |
| [`isUuid`](./src/is-uuid/is-uuid.ts)                                                        | Reports whether text is an RFC 9562 UUID, by the rules of Zod's `uuid`.                   |
| [`isVat`](./src/is-vat/is-vat.ts)                                                           | Reports whether text is a VAT number for a known prefix.                                  |
| [`listPostalCodeCountries`](./src/list-postal-code-countries/list-postal-code-countries.ts) | Lists the countries `isPostalCode` knows.                                                 |
| [`listVatCountries`](./src/list-vat-countries/list-vat-countries.ts)                        | Lists the VAT prefixes `isVat` knows.                                                     |
