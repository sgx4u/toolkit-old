/**
 * ISO 3166-1 alpha-2 countries whose national bank-code shape `isBankCode`
 * knows.
 *
 * Formats:
 * - AT, BE, CH, CZ, DE, DK, FI, FR, GR, HK, IE, IT, JP, KR, NL, NO, NZ, PL,
 *   PT, RU, SE, SG, SK, TH, TW, ZA: Goldman Sachs Transaction Banking
 *   "Global Routing Codes" (as of 2025-03-31) and the MUFG clearing-code
 *   table (2025-11-17).
 * - AU BSB, CA CPA, GB sort code, IN IFSC, US ABA: the same tables, with
 *   the hyphenated forms named by Pay.UK, APCA and Payments Canada.
 * - CN CNAPS: 12 digits, People's Bank of China.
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
