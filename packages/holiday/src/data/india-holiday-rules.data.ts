import type { HolidayRuleType } from "@sgx4u/date-time-toolkit";
import type { CalendarDateType } from "@sgx4u/date-time-toolkit";

/**
 * A published calendar date used by a year table.
 *
 */
function published({
    year,
    month,
    day,
}: {
    year: number;
    month: number;
    day: number;
}): CalendarDateType {
    return { year, month, day };
}

/**
 * Holi (Dhulandi) for Central Government offices.
 *
 * 2025 is the ESIC Delhi list. 2026 is the Ministry of Parliamentary Affairs
 * calendar. 2027 is DoPT F. No. 12/2/2023-JCA. 2028–2030 are expected New
 * Delhi dates and can move when the gazette is published.
 */
const holi: Readonly<Record<number, CalendarDateType>> = {
    2025: published({ year: 2025, month: 3, day: 14 }),
    2026: published({ year: 2026, month: 3, day: 4 }),
    2027: published({ year: 2027, month: 3, day: 23 }),
    2028: published({ year: 2028, month: 3, day: 11 }),
    2029: published({ year: 2029, month: 3, day: 1 }),
    2030: published({ year: 2030, month: 3, day: 20 }),
};

/**
 * Diwali (Deepavali) for Central Government offices in Delhi.
 *
 * 2027 is 29 October in the DoPT office memorandum. 2028–2030 are expected.
 */
const diwali: Readonly<Record<number, CalendarDateType>> = {
    2025: published({ year: 2025, month: 10, day: 20 }),
    2026: published({ year: 2026, month: 11, day: 8 }),
    2027: published({ year: 2027, month: 10, day: 29 }),
    2028: published({ year: 2028, month: 10, day: 17 }),
    2029: published({ year: 2029, month: 11, day: 5 }),
    2030: published({ year: 2030, month: 10, day: 26 }),
};

/**
 * Id-ul-Fitr. 2028–2030 follow the expected moon and can change.
 */
const eidAlFitr: Readonly<Record<number, CalendarDateType>> = {
    2025: published({ year: 2025, month: 3, day: 31 }),
    2026: published({ year: 2026, month: 3, day: 21 }),
    2027: published({ year: 2027, month: 3, day: 10 }),
    2028: published({ year: 2028, month: 2, day: 27 }),
    2029: published({ year: 2029, month: 2, day: 15 }),
    2030: published({ year: 2030, month: 2, day: 5 }),
};

/**
 * Id-ul-Zuha (Eid al-Adha). 2028–2030 are expected.
 */
const eidAlAdha: Readonly<Record<number, CalendarDateType>> = {
    2025: published({ year: 2025, month: 6, day: 7 }),
    2026: published({ year: 2026, month: 5, day: 27 }),
    2027: published({ year: 2027, month: 5, day: 17 }),
    2028: published({ year: 2028, month: 5, day: 6 }),
    2029: published({ year: 2029, month: 4, day: 25 }),
    2030: published({ year: 2030, month: 4, day: 14 }),
};

/**
 * National holidays of India.
 *
 * Republic Day, Independence Day, and Gandhi Jayanti are fixed public
 * holidays. Good Friday and Christmas follow the calendar. Holi, Diwali,
 * Eid al-Fitr, and Eid al-Adha use the Central Government dates for 2025
 * through 2027 (ESIC Delhi 2025, Ministry of Parliamentary Affairs 2026,
 * and DoPT office memorandum F. No. 12/2/2023-JCA for 2027). Years 2028
 * through 2030 are expected dates for New Delhi and are replaced when the
 * gazette for that year is published. A year missing from a table produces
 * no holiday.
 *
 * The list is a subset of the Central Government holidays: it leaves out
 * the other gazetted holidays, such as Dussehra, Guru Nanak's Birthday, and
 * Buddha Purnima, and the restricted and state holidays, which a caller adds
 * as rules. The lunar dates cover 2025 through 2030.
 */
export const indiaHolidayRules: readonly HolidayRuleType[] = [
    { name: "Republic Day", date: { kind: "fixed", month: 1, day: 26 } },
    { name: "Holi", date: { kind: "year-table", dates: holi } },
    { name: "Eid al-Fitr", date: { kind: "year-table", dates: eidAlFitr } },
    { name: "Good Friday", date: { kind: "easter-offset", days: -2 } },
    { name: "Eid al-Adha", date: { kind: "year-table", dates: eidAlAdha } },
    { name: "Independence Day", date: { kind: "fixed", month: 8, day: 15 } },
    { name: "Gandhi Jayanti", date: { kind: "fixed", month: 10, day: 2 } },
    { name: "Diwali", date: { kind: "year-table", dates: diwali } },
    { name: "Christmas", date: { kind: "fixed", month: 12, day: 25 } },
];
