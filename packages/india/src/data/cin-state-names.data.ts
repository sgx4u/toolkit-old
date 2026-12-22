/**
 * State names by the two letters in places 7 and 8 of a CIN. Some states have
 * two codes, one for each Registrar of Companies or for an earlier spelling.
 *
 * Read from the CINs of the Ministry of Corporate Affairs' company master data
 * on data.gov.in (data set 4dbe5667-7b6b-41d7-82af-211562424d9a), checked
 * 2026-12-23. `CT` and `OR` are from the stock exchange filings of companies
 * of those states, checked the same day.
 */
export const cinStateNameByCode: Readonly<Record<string, string>> = {
    AN: "Andaman and Nicobar",
    AP: "Andhra Pradesh",
    AR: "Arunachal Pradesh",
    AS: "Assam",
    BR: "Bihar",
    CH: "Chandigarh",
    CT: "Chhattisgarh",
    DC: "Delhi",
    DD: "Dadra and Nagar Haveli and Daman and Diu",
    DL: "Delhi",
    DN: "Dadra and Nagar Haveli and Daman and Diu",
    GA: "Goa",
    GJ: "Gujarat",
    HP: "Himachal Pradesh",
    HR: "Haryana",
    JH: "Jharkhand",
    JK: "Jammu and Kashmir",
    KA: "Karnataka",
    KL: "Kerala",
    LD: "Lakshadweep",
    LH: "Ladakh",
    MH: "Maharashtra",
    ML: "Meghalaya",
    MN: "Manipur",
    MP: "Madhya Pradesh",
    MZ: "Mizoram",
    NL: "Nagaland",
    OD: "Odisha",
    OR: "Odisha",
    PB: "Punjab",
    PN: "Maharashtra",
    PY: "Puducherry",
    RJ: "Rajasthan",
    SK: "Sikkim",
    TG: "Telangana",
    TN: "Tamil Nadu",
    TR: "Tripura",
    TS: "Telangana",
    TZ: "Tamil Nadu",
    UP: "Uttar Pradesh",
    UR: "Uttarakhand",
    WB: "West Bengal",
};
