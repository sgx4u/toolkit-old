<div align="center">
<h1 align="center">📚 Third-Party Notices 📚</h1>

<h3 align="center">The data and code of others that packages of this toolkit contain, and the terms they keep.</h3>
</div>

<br />

The code of the toolkit is under the [MIT license](./LICENSE). Some packages also contain data, or rules derived from the code of others, that keep the terms of their source. This page lists them by package. A package that is not listed contains nothing under other terms.

The source, its notice and the date or version are at the top of the file named here, and the notices that a license asks for are also in the published files. This page is a guide to those notices and does not replace them. The dependencies a package installs from npm have licenses of their own and are not listed.

<br />

<h2 id="terms-to-check">⚖️ Terms that ask for more than a notice</h2>

- **`url`**: the Public Suffix List is under the [Mozilla Public License 2.0](https://mozilla.org/MPL/2.0/). A changed copy of that file stays under the MPL. The license does not reach the code beside it.
- **`locale-data`** and **`validate`**: data under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) asks you to credit the source, GeoNames and Google.
- **`india`**: the PIN code data is under the [Government Open Data License - India](https://www.data.gov.in/government-open-data-license-india), which asks you to credit the source.
- **`locale-data`** and **`money`**: the ISO 4217 currency list published by SIX states no open license. Only codes, names and minor digits are taken from it.
- **`validate`**: the Maestro, Mir and RuPay card prefixes and Discover `6590`–`6599` are stated only by a [Wikipedia article](https://en.wikipedia.org/wiki/Payment_card_number), whose text is under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Only the number ranges are taken from it.

<br />

<h2 id="packages">📦 By package</h2>

File names are those in `packages/<name>/src/data/`.

### `color`

- `machado-cvd-matrices`: the color blindness matrices of Machado, Oliveira and Fernandes (2009), published by the authors as supplementary material of their paper.

### `date-time`

- `iana-time-zones`: the IANA Time Zone Database, public domain.
- `windows-time-zones`: Unicode CLDR, Unicode License v3, © Unicode, Inc.

### `email`

- `disposable-email-domains`: disposable-email-domains, CC0 1.0.
- `free-email-providers`: public_email_domains by cricci, CC0 1.0.
- `role-email-local-parts`: role-based-email-addresses, MIT, © 2015 Mixmax, Inc.

### `emoji`

- `emoji-keywords`, `emoji-names`, `emoji-order`, `emoji-skin-tones`: Unicode data, Unicode License v3, © Unicode, Inc.
- `emoji-shortcodes`: gemoji, MIT, © 2019 GitHub, Inc.

### `html`

- `html-named-characters`: the WHATWG HTML standard, BSD 3-Clause, © WHATWG.

### `india`

- `ifsc-bank-names`: the IFSC data set of Razorpay, public domain, checked against a list of the Reserve Bank of India.
- `pin-code-state-codes`: the All India Pincode Directory, Government Open Data License - India.
- `cin-state-names`: read from the company master data on data.gov.in.

### `language`

- `language-ngrams`: Nito-ELD, Apache License 2.0, © 2023 Nito T.M.
- `profanity`: cuss, MIT, © 2016 Titus Wormer.
- `stop-words`: the Snowball stemmer lists and the Hindi list by Jacques Savoy, BSD 3-Clause.
- `syllable-exceptions`: the CMU Pronouncing Dictionary, BSD 2-Clause, © 1993-2015 Carnegie Mellon University.

### `locale-data`

- `countries`, `country-aliases`, `country-groups`, `languages`, `measurement`, `subdivisions`: Unicode CLDR, Unicode License v3, © Unicode, Inc. `countries` and `country-aliases` also hold GeoNames data, CC BY 4.0.
- `calling-codes`: libphonenumber, Apache License 2.0, © Google Inc.
- `currencies`: ISO 4217 list one, published by SIX.
- Smaller sources, such as Wikidata (CC0), are named in the files.

### `money`

- `currency-exponents`: ISO 4217 list one, published by SIX.

### `password`

- `common-passwords`: SecLists, MIT, © 2018 Daniel Miessler.

### `phone`

- `phone-number`, `phone-number-format`, `phone-number-leading`, `phone-number-type`: libphonenumber, Apache License 2.0, © Google Inc.

### `redact`

- `secret-patterns`: the default rules of gitleaks, MIT, © 2019 Zachary Rice.

### `string`

- `bidi-strong`: Unicode Character Database, Unicode License v3, © Unicode, Inc.

### `token`

- `o200k-base`: tiktoken, MIT, © 2022 OpenAI, Shantanu Jain.

### `unicode`

- `confusables`, `script-names`: Unicode data, Unicode License v3, © Unicode, Inc.

### `url`

- `public-suffixes`: the Public Suffix List, Mozilla Public License 2.0.

### `validate`

- `card-iin-ranges`: documents of the card networks, credit-card-type (MIT, © 2014 Braintree) and the Wikipedia article above.
- `iana-tlds`: the list of top-level domains published by IANA.
- `iso-3166-1`, `iso-4217`: Unicode CLDR, Unicode License v3, © Unicode, Inc.
- `license-plate-patterns`: validator.js, MIT, © 2018 Chris O'Hara, and national sources.
- `national-id`, `tax-id`, `vat-rules`, `passport-patterns`: stdnum, MIT, © 2020 David Koblas. `passport-patterns` also uses validator.js, MIT, © 2018 Chris O'Hara. The utilities beside them are derived from stdnum too.
- `postal-code-patterns`: libaddressinput, CC BY 4.0, © Google.
- `reserved-usernames`: reserved-usernames by shouldbee, MIT, © 2014.
