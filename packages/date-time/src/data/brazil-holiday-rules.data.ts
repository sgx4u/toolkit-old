import type { HolidayRuleType } from "../types/holiday.type.js";

/**
 * National holidays of Brazil.
 *
 * Lei 662/1949, as amended by Lei 10.607/2002, names New Year's Day,
 * Tiradentes, Labour Day, Independence Day, All Souls' Day, Republic
 * Day, and Christmas Day. Our Lady of Aparecida is Lei 6.802/1980.
 * Good Friday is listed as a national holiday on the federal calendars
 * of 2024, 2025, and 2026. Black Consciousness Day starts in 2024
 * (Lei 14.759/2023). Carnival and other optional days are left out. A
 * weekend holiday stays on its date.
 */
export const brazilHolidayRules: readonly HolidayRuleType[] = [
    {
        name: "New Year's Day",
        date: { kind: "fixed", month: 1, day: 1 },
    },
    {
        name: "Good Friday",
        date: { kind: "easter-offset", days: -2 },
    },
    {
        name: "Tiradentes Day",
        date: { kind: "fixed", month: 4, day: 21 },
        activeFromYear: 2002,
    },
    {
        name: "Labour Day",
        date: { kind: "fixed", month: 5, day: 1 },
    },
    {
        name: "Independence Day",
        date: { kind: "fixed", month: 9, day: 7 },
    },
    {
        name: "Our Lady of Aparecida",
        date: { kind: "fixed", month: 10, day: 12 },
        activeFromYear: 1980,
    },
    {
        name: "All Souls' Day",
        date: { kind: "fixed", month: 11, day: 2 },
        activeFromYear: 2002,
    },
    {
        name: "Republic Day",
        date: { kind: "fixed", month: 11, day: 15 },
    },
    {
        name: "Black Consciousness Day",
        date: { kind: "fixed", month: 11, day: 20 },
        activeFromYear: 2024,
    },
    {
        name: "Christmas Day",
        date: { kind: "fixed", month: 12, day: 25 },
    },
];
