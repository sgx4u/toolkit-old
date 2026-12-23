# Function reference

Every function `@sgx4u/holiday-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                                                     | What it does                                                                                  |
| ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| [`australiaHolidays`](./src/australia-holidays/australia-holidays.ts)                                        | Nationwide public holidays of Australia for one year, as `{ date, name }`.                    |
| [`austriaHolidays`](./src/austria-holidays/austria-holidays.ts)                                              | Public holidays of Austria for one year, as `{ date, name }`.                                 |
| [`belgiumHolidays`](./src/belgium-holidays/belgium-holidays.ts)                                              | Public holidays of Belgium for one year, as `{ date, name }`.                                 |
| [`brazilHolidays`](./src/brazil-holidays/brazil-holidays.ts)                                                 | National holidays of Brazil for one year, as `{ date, name }`.                                |
| [`canadaHolidays`](./src/canada-holidays/canada-holidays.ts)                                                 | General holidays of Canada for one year, as `{ date, name }`.                                 |
| [`denmarkHolidays`](./src/denmark-holidays/denmark-holidays.ts)                                              | Public holidays of Denmark for one year, as `{ date, name }`.                                 |
| [`franceHolidays`](./src/france-holidays/france-holidays.ts)                                                 | National public holidays of France for one year, as `{ date, name }`.                         |
| [`germanyHolidays`](./src/germany-holidays/germany-holidays.ts)                                              | Nationwide public holidays of Germany for one year, as `{ date, name }`.                      |
| [`getAustraliaHolidayRules`](./src/get-australia-holiday-rules/get-australia-holiday-rules.ts)               | Returns the rules for the holidays that `australiaHolidays` lists.                            |
| [`getAustriaHolidayRules`](./src/get-austria-holiday-rules/get-austria-holiday-rules.ts)                     | Returns the rules for the holidays that `austriaHolidays` lists.                              |
| [`getBelgiumHolidayRules`](./src/get-belgium-holiday-rules/get-belgium-holiday-rules.ts)                     | Returns the rules for the holidays that `belgiumHolidays` lists.                              |
| [`getBrazilHolidayRules`](./src/get-brazil-holiday-rules/get-brazil-holiday-rules.ts)                        | Returns the rules for the holidays that `brazilHolidays` lists.                               |
| [`getCanadaHolidayRules`](./src/get-canada-holiday-rules/get-canada-holiday-rules.ts)                        | Returns the rules for the holidays that `canadaHolidays` lists.                               |
| [`getDenmarkHolidayRules`](./src/get-denmark-holiday-rules/get-denmark-holiday-rules.ts)                     | Returns the rules for the holidays that `denmarkHolidays` lists.                              |
| [`getFranceHolidayRules`](./src/get-france-holiday-rules/get-france-holiday-rules.ts)                        | Returns the rules for the holidays that `franceHolidays` lists.                               |
| [`getGermanyHolidayRules`](./src/get-germany-holiday-rules/get-germany-holiday-rules.ts)                     | Returns the rules for the holidays that `germanyHolidays` lists.                              |
| [`getIndiaHolidayRules`](./src/get-india-holiday-rules/get-india-holiday-rules.ts)                           | Returns the rules for the national holidays of India that `indiaHolidays` lists.              |
| [`getIrelandHolidayRules`](./src/get-ireland-holiday-rules/get-ireland-holiday-rules.ts)                     | Returns the rules for the holidays that `irelandHolidays` lists.                              |
| [`getItalyHolidayRules`](./src/get-italy-holiday-rules/get-italy-holiday-rules.ts)                           | Returns the rules for the holidays that `italyHolidays` lists.                                |
| [`getJapanHolidayRules`](./src/get-japan-holiday-rules/get-japan-holiday-rules.ts)                           | Returns the rules for the holidays that `japanHolidays` lists.                                |
| [`getMexicoHolidayRules`](./src/get-mexico-holiday-rules/get-mexico-holiday-rules.ts)                        | Returns the rules for the holidays that `mexicoHolidays` lists.                               |
| [`getNetherlandsHolidayRules`](./src/get-netherlands-holiday-rules/get-netherlands-holiday-rules.ts)         | Returns the rules for the holidays that `netherlandsHolidays` lists.                          |
| [`getNewZealandHolidayRules`](./src/get-new-zealand-holiday-rules/get-new-zealand-holiday-rules.ts)          | Returns the rules for the holidays that `newZealandHolidays` lists.                           |
| [`getNorwayHolidayRules`](./src/get-norway-holiday-rules/get-norway-holiday-rules.ts)                        | Returns the rules for the holidays that `norwayHolidays` lists.                               |
| [`getPolandHolidayRules`](./src/get-poland-holiday-rules/get-poland-holiday-rules.ts)                        | Returns the rules for the holidays that `polandHolidays` lists.                               |
| [`getPortugalHolidayRules`](./src/get-portugal-holiday-rules/get-portugal-holiday-rules.ts)                  | Returns the rules for the holidays that `portugalHolidays` lists.                             |
| [`getSouthAfricaHolidayRules`](./src/get-south-africa-holiday-rules/get-south-africa-holiday-rules.ts)       | Returns the rules for the holidays that `southAfricaHolidays` lists.                          |
| [`getSpainHolidayRules`](./src/get-spain-holiday-rules/get-spain-holiday-rules.ts)                           | Returns the rules for the holidays that `spainHolidays` lists.                                |
| [`getUnitedKingdomHolidayRules`](./src/get-united-kingdom-holiday-rules/get-united-kingdom-holiday-rules.ts) | Returns the rules for the England and Wales bank holidays that `unitedKingdomHolidays` lists. |
| [`getUnitedStatesHolidayRules`](./src/get-united-states-holiday-rules/get-united-states-holiday-rules.ts)    | Returns the rules for the United States federal holidays that `unitedStatesHolidays` lists.   |
| [`indiaHolidays`](./src/india-holidays/india-holidays.ts)                                                    | National holidays of India for one year, as `{ date, name }`.                                 |
| [`irelandHolidays`](./src/ireland-holidays/ireland-holidays.ts)                                              | Public holidays of Ireland for one year, as `{ date, name }`.                                 |
| [`italyHolidays`](./src/italy-holidays/italy-holidays.ts)                                                    | National public holidays of Italy for one year, as `{ date, name }`.                          |
| [`japanHolidays`](./src/japan-holidays/japan-holidays.ts)                                                    | National holidays of Japan for one year, as `{ date, name }`.                                 |
| [`mexicoHolidays`](./src/mexico-holidays/mexico-holidays.ts)                                                 | Mandatory rest days of Mexico for one year, as `{ date, name }`.                              |
| [`netherlandsHolidays`](./src/netherlands-holidays/netherlands-holidays.ts)                                  | Official public holidays of the Netherlands for one year, as `{ date, name }`.                |
| [`newZealandHolidays`](./src/new-zealand-holidays/new-zealand-holidays.ts)                                   | National public holidays of New Zealand for one year, as `{ date, name }`.                    |
| [`norwayHolidays`](./src/norway-holidays/norway-holidays.ts)                                                 | Public holidays of Norway for one year, as `{ date, name }`.                                  |
| [`polandHolidays`](./src/poland-holidays/poland-holidays.ts)                                                 | Public holidays of Poland for one year, as `{ date, name }`.                                  |
| [`portugalHolidays`](./src/portugal-holidays/portugal-holidays.ts)                                           | Mandatory public holidays of Portugal for one year, as `{ date, name }`.                      |
| [`southAfricaHolidays`](./src/south-africa-holidays/south-africa-holidays.ts)                                | Public holidays of South Africa for one year, as `{ date, name }`.                            |
| [`spainHolidays`](./src/spain-holidays/spain-holidays.ts)                                                    | National public holidays of Spain for one year, as `{ date, name }`.                          |
| [`unitedKingdomHolidays`](./src/united-kingdom-holidays/united-kingdom-holidays.ts)                          | England and Wales bank holidays for one year, as `{ date, name }`.                            |
| [`unitedStatesHolidays`](./src/united-states-holidays/united-states-holidays.ts)                             | United States federal holidays for one year, as `{ date, name }`.                             |
