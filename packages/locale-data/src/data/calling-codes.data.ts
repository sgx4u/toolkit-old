/**
 * The countries of each shared calling code, the main country first.
 * Checked 2026-12-23. Source: the numbering plans of @sgx4u/phone-toolkit, which come from Google
 * libphonenumber (Copyright Google Inc., Apache License 2.0,
 * http://www.apache.org/licenses/LICENSE-2.0) through libphonenumber-js
 * (Copyright (c) 2016 @catamphetamine, MIT License).
 *
 * Written by scripts/write-data.mjs. Do not edit by hand.
 */
export const callingCodeCountries: Readonly<Record<string, readonly string[]>> =
    {
        "1": [
            "US",
            "AG",
            "AI",
            "AS",
            "BB",
            "BM",
            "BS",
            "CA",
            "DM",
            "DO",
            "GD",
            "GU",
            "JM",
            "KN",
            "KY",
            "LC",
            "MP",
            "MS",
            "PR",
            "SX",
            "TC",
            "TT",
            "VC",
            "VG",
            "VI",
        ],
        "7": ["RU", "KZ"],
        "39": ["IT", "VA"],
        "44": ["GB", "GG", "IM", "JE"],
        "47": ["NO", "SJ"],
        "61": ["AU", "CC", "CX"],
        "212": ["MA", "EH"],
        "262": ["RE", "YT"],
        "358": ["FI", "AX"],
        "590": ["GP", "BL", "MF"],
        "599": ["CW", "BQ"],
    };
