/**
 * Other names of countries, joined with "|". Checked 2026-12-23.
 * Sources:
 *
 * - Short and variant names: Unicode CLDR 49.0.0, under the Unicode License v3
 * (https://www.unicode.org/license.txt). Copyright © 2001–2026 Unicode, Inc.
 * Permission is granted to use, copy, modify and distribute these data files,
 * provided that this copyright and permission notice appear with all copies or
 * in associated documentation. THE DATA FILES ARE PROVIDED "AS IS", WITHOUT
 * WARRANTY OF ANY KIND. SPDX-License-Identifier: Unicode-3.0
 *
 * - GeoNames countryInfo.txt (https://www.geonames.org), by GeoNames, under
 * the Creative Commons Attribution 4.0 License
 * (https://creativecommons.org/licenses/by/4.0/). Changed: only some columns are
 * kept.
 *
 * - Everyday and formal names listed in scripts/sources.json.
 *
 * Written by scripts/write-data.mjs. Do not edit by hand.
 */
export const countryAliases: Readonly<Record<string, string>> = {
    AE: "UAE|Emirates",
    AG: "Antigua and Barbuda",
    AX: "Aland Islands",
    BA: "Bosnia|Bosnia and Herzegovina",
    BL: "Saint Barthelemy",
    BN: "Brunei Darussalam",
    BO: "Plurinational State of Bolivia|Bolivia, Plurinational State of",
    BQ: "Bonaire, Saint Eustatius and Saba ",
    CC: "Cocos Islands",
    CD: "Congo (DRC)|Democratic Republic of the Congo|DR Congo|DRC|Congo, The Democratic Republic of the",
    CG: "Congo (Republic)|Republic of the Congo",
    CI: "Ivory Coast",
    CN: "PRC|People's Republic of China",
    CV: "Cabo Verde",
    CW: "Curacao",
    CZ: "Czech Republic",
    FK: "Falkland Islands (Islas Malvinas)",
    GB: "UK|Great Britain|Britain|United Kingdom of Great Britain and Northern Ireland",
    GS: "South Georgia and the South Sandwich Islands",
    HK: "Hong Kong",
    HM: "Heard & McDonald Islands|Heard Island and McDonald Islands",
    IE: "Republic of Ireland",
    IR: "Islamic Republic of Iran|Iran, Islamic Republic of",
    KN: "Saint Kitts and Nevis",
    KP: "DPRK|Democratic People's Republic of Korea",
    KR: "Republic of Korea|Korea, Republic of",
    LA: "Lao People's Democratic Republic|Lao",
    LC: "Saint Lucia",
    MD: "Republic of Moldova|Moldova, Republic of",
    MF: "Saint Martin",
    MK: "Macedonia",
    MM: "Myanmar|Burma",
    MO: "Macao",
    NL: "The Netherlands|Holland",
    NR: "Naoero",
    NZ: "Aotearoa New Zealand",
    PM: "Saint Pierre and Miquelon",
    PN: "Pitcairn",
    PS: "Palestine|Palestinian Territory",
    RE: "Reunion",
    RU: "Russian Federation",
    SH: "St. Helena|Saint Helena",
    SJ: "Svalbard and Jan Mayen",
    ST: "Sao Tome and Principe",
    SY: "Syrian Arab Republic",
    SZ: "Swaziland",
    TC: "Turks and Caicos Islands",
    TF: "French Southern Territories",
    TL: "East Timor|Timor Leste",
    TR: "Turkey",
    TT: "Trinidad and Tobago",
    TZ: "United Republic of Tanzania|Tanzania, United Republic of",
    UM: "United States Minor Outlying Islands",
    US: "US|USA|U.S.A.|U.S.|United States of America|America",
    VA: "Vatican|Holy See",
    VC: "Saint Vincent and the Grenadines",
    VE: "Bolivarian Republic of Venezuela|Venezuela, Bolivarian Republic of",
    VN: "Viet Nam",
    WF: "Wallis and Futuna",
};
