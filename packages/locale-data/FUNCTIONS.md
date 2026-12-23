# Function reference

Every function `@sgx4u/locale-data-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                                            | What it does                                                                                               |
| --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| [`CONTINENTS`](./src/constants/continents.constant.ts)                                              | The continents with their two-letter codes, sorted by name.                                                |
| [`COUNTRIES`](./src/data/countries.data.ts)                                                         | Every country of ISO 3166-1, and Kosovo, in the order of the alpha-2 code.                                 |
| [`CURRENCIES`](./src/data/currencies.data.ts)                                                       | Every active currency of ISO 4217, in the order of the code, with the funds, the metals and the `X` codes. |
| [`LANGUAGES`](./src/data/languages.data.ts)                                                         | Every language of ISO 639-1, in the order of the two-letter code.                                          |
| [`findCountryByName`](./src/find-country-by-name/find-country-by-name.ts)                           | Returns the country whose English or everyday name matches.                                                |
| [`findSubdivisionByName`](./src/find-subdivision-by-name/find-subdivision-by-name.ts)               | Returns the state or province of a country that a name or short code means.                                |
| [`getCountriesByCallingCode`](./src/get-countries-by-calling-code/get-countries-by-calling-code.ts) | Returns the countries that share a telephone country code, the main one first.                             |
| [`getCountry`](./src/get-country/get-country.ts)                                                    | Returns a country by any of its codes.                                                                     |
| [`getCountryFlag`](./src/get-country-flag/get-country-flag.ts)                                      | Returns the flag emoji of an alpha-2 country code.                                                         |
| [`getCountryGroups`](./src/get-country-groups/get-country-groups.ts)                                | Lists the groups of countries a country is a member of.                                                    |
| [`getCountryName`](./src/get-country-name/get-country-name.ts)                                      | Returns the name of a country in a locale.                                                                 |
| [`getCurrency`](./src/get-currency/get-currency.ts)                                                 | Returns a currency by its code.                                                                            |
| [`getCurrencyCountries`](./src/get-currency-countries/get-currency-countries.ts)                    | Returns the countries that use a currency, sorted by English name.                                         |
| [`getCurrencyName`](./src/get-currency-name/get-currency-name.ts)                                   | Returns the name of a currency in a locale.                                                                |
| [`getLanguage`](./src/get-language/get-language.ts)                                                 | Returns a language by its two- or three-letter code.                                                       |
| [`getLanguageName`](./src/get-language-name/get-language-name.ts)                                   | Returns the name of a language in a locale.                                                                |
| [`getMeasurementSystem`](./src/get-measurement-system/get-measurement-system.ts)                    | Returns the distance unit, temperature unit and paper size a country uses.                                 |
| [`getSubdivision`](./src/get-subdivision/get-subdivision.ts)                                        | Returns one state or province by its ISO 3166-2 code.                                                      |
| [`getSubdivisions`](./src/get-subdivisions/get-subdivisions.ts)                                     | Returns the states, provinces and other parts of a country, sorted by name.                                |
| [`isCountryInGroup`](./src/is-country-in-group/is-country-in-group.ts)                              | Reports whether a country is a member of a group of countries.                                             |
| [`listCountries`](./src/list-countries/list-countries.ts)                                           | Lists countries sorted by name, for a country picker.                                                      |
| [`listCurrencies`](./src/list-currencies/list-currencies.ts)                                        | Lists the currencies countries use, sorted by name, for a currency picker.                                 |
| [`listLanguages`](./src/list-languages/list-languages.ts)                                           | Lists the languages of ISO 639-1 sorted by name, for a language menu.                                      |
