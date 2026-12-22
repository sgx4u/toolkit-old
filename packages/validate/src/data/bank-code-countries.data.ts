/**
 * ISO 3166-1 alpha-2 countries whose national bank-code shape `isBankCode`
 * knows.
 *
 * Formats:
 * - AT, BE, CZ, DE, DK, FR, GR, HK, IE, IT, JP, KR, NL, NO, NZ, RU, SE,
 *   SG, SK, TH, TW, ZA: Goldman Sachs Transaction Banking
 *   "Global Routing Codes" (as of 2025-03-31) and the MUFG clearing-code
 *   table (2025-11-17).
 * - AU BSB, CA CPA, GB sort code, IN IFSC, US ABA: the same tables, with
 *   the hyphenated forms named by Pay.UK, APCA and Payments Canada.
 * - CH IID: 3 to 5 digits, SIX.
 * - FI: 1 to 4 digits, the length set by the prefix, Finance Finland
 *   "Finnish Monetary Institution Codes and BICs".
 * - PT: 4-digit bank code, Banco de Portugal.
 * - PL: 8-digit settlement number with a weighted mod 10 check digit,
 *   Narodowy Bank Polski.
 * - CN CNAPS: 12 digits with a mod 11,10 check digit, People's Bank of China.
 * - ES: 4-digit entidad, Banco de España.
 * - BR COMPE: 3 digits, Banco Central do Brasil.
 * - MX: 3-digit bank code at the start of a CLABE, Banco de México.
 *
 * These are published identifier shapes, not a registry of issued codes.
 */
export const bankCodeCountries: readonly string[] = [
    "AT",
    "AU",
    "BE",
    "BR",
    "CA",
    "CH",
    "CN",
    "CZ",
    "DE",
    "DK",
    "ES",
    "FI",
    "FR",
    "GB",
    "GR",
    "HK",
    "IE",
    "IN",
    "IT",
    "JP",
    "KR",
    "MX",
    "NL",
    "NO",
    "NZ",
    "PL",
    "PT",
    "RU",
    "SE",
    "SG",
    "SK",
    "TH",
    "TW",
    "US",
    "ZA",
];
