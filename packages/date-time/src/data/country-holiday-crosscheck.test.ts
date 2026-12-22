import { describe, expect, it } from "vitest";
import { australiaHolidays } from "../australia-holidays/australia-holidays.js";
import { brazilHolidays } from "../brazil-holidays/brazil-holidays.js";
import { canadaHolidays } from "../canada-holidays/canada-holidays.js";
import { franceHolidays } from "../france-holidays/france-holidays.js";
import { germanyHolidays } from "../germany-holidays/germany-holidays.js";
import { irelandHolidays } from "../ireland-holidays/ireland-holidays.js";
import { italyHolidays } from "../italy-holidays/italy-holidays.js";
import { japanHolidays } from "../japan-holidays/japan-holidays.js";
import { mexicoHolidays } from "../mexico-holidays/mexico-holidays.js";
import { netherlandsHolidays } from "../netherlands-holidays/netherlands-holidays.js";
import { newZealandHolidays } from "../new-zealand-holidays/new-zealand-holidays.js";
import { southAfricaHolidays } from "../south-africa-holidays/south-africa-holidays.js";
import { spainHolidays } from "../spain-holidays/spain-holidays.js";

const japanOfficial: Record<number, string[]> = {
    2024: [
        "2024-01-01",
        "2024-01-08",
        "2024-02-11",
        "2024-02-12",
        "2024-02-23",
        "2024-03-20",
        "2024-04-29",
        "2024-05-03",
        "2024-05-04",
        "2024-05-05",
        "2024-05-06",
        "2024-07-15",
        "2024-08-11",
        "2024-08-12",
        "2024-09-16",
        "2024-09-22",
        "2024-09-23",
        "2024-10-14",
        "2024-11-03",
        "2024-11-04",
        "2024-11-23",
    ],
    2025: [
        "2025-01-01",
        "2025-01-13",
        "2025-02-11",
        "2025-02-23",
        "2025-02-24",
        "2025-03-20",
        "2025-04-29",
        "2025-05-03",
        "2025-05-04",
        "2025-05-05",
        "2025-05-06",
        "2025-07-21",
        "2025-08-11",
        "2025-09-15",
        "2025-09-23",
        "2025-10-13",
        "2025-11-03",
        "2025-11-23",
        "2025-11-24",
    ],
    2026: [
        "2026-01-01",
        "2026-01-12",
        "2026-02-11",
        "2026-02-23",
        "2026-03-20",
        "2026-04-29",
        "2026-05-03",
        "2026-05-04",
        "2026-05-05",
        "2026-05-06",
        "2026-07-20",
        "2026-08-11",
        "2026-09-21",
        "2026-09-22",
        "2026-09-23",
        "2026-10-12",
        "2026-11-03",
        "2026-11-23",
    ],
};

describe("country holiday cross-check", () => {
    it("matches the Cabinet Office list for 2024, 2025, and 2026", () => {
        for (const year of [2024, 2025, 2026]) {
            expect(
                (japanHolidays(year) ?? []).map((holiday) => holiday.date),
            ).toEqual(japanOfficial[year]);
        }
    });

    it("matches the Cabinet Office list in years with a change of law", () => {
        const count = (year: number) => japanHolidays(year)?.length;
        expect(dates(japanHolidays(1959))).toContain("1959-04-10");
        expect(dates(japanHolidays(1973))).toContain("1973-04-30");
        expect(dates(japanHolidays(1973))).not.toContain("1973-02-12");
        expect(dates(japanHolidays(1985))).not.toContain("1985-05-04");
        expect(dates(japanHolidays(1988))).toContain("1988-05-04");
        expect(dates(japanHolidays(2009))).toContain("2009-09-22");
        expect(dates(japanHolidays(2019))).toContain("2019-04-30");
        expect([1959, 1973, 1985, 1988, 2009, 2019].map(count)).toEqual([
            10, 14, 15, 14, 17, 22,
        ]);
    });

    it("lists the holidays declared for one year", () => {
        expect(dates(australiaHolidays(2022))).toContain("2022-09-22");
        expect(dates(newZealandHolidays(2022))).toContain("2022-09-26");
        expect(dates(irelandHolidays(2022))).toContain("2022-03-18");
    });

    it("matches published dates for the other countries in 2024, 2025, and 2026", () => {
        expect(dates(canadaHolidays(2024))).toContain("2024-05-20");
        expect(dates(canadaHolidays(2025))).toContain("2025-05-19");
        expect(dates(canadaHolidays(2026))).toContain("2026-05-18");
        expect(dates(canadaHolidays(2021))).toContain("2021-09-30");
        expect(dates(canadaHolidays(2020))).not.toContain("2020-09-30");

        expect(dates(australiaHolidays(2025))).toContain("2025-01-27");
        expect(dates(australiaHolidays(2026))).toContain("2026-04-25");
        expect(dates(australiaHolidays(2026))).toContain("2026-12-28");

        expect(dates(newZealandHolidays(2024))).toContain("2024-06-28");
        expect(dates(newZealandHolidays(2025))).toContain("2025-06-20");
        expect(dates(newZealandHolidays(2026))).toContain("2026-04-27");
        expect(dates(newZealandHolidays(2026))).toContain("2026-07-10");
        expect(dates(newZealandHolidays(2026))).toContain("2026-12-28");

        expect(dates(irelandHolidays(2024))).toContain("2024-02-05");
        expect(dates(irelandHolidays(2025))).toContain("2025-02-03");
        expect(dates(irelandHolidays(2026))).toContain("2026-02-02");
        expect(dates(irelandHolidays(2022))).not.toContain("2022-02-07");

        expect(dates(germanyHolidays(2024))).toContain("2024-10-03");
        expect(dates(germanyHolidays(2017))).toContain("2017-10-31");
        expect(dates(germanyHolidays(2018))).not.toContain("2018-10-31");

        expect(dates(franceHolidays(2026))).toContain("2026-04-06");
        expect(dates(franceHolidays(2026))).toContain("2026-05-14");

        expect(dates(italyHolidays(2025))).not.toContain("2025-10-04");
        expect(dates(italyHolidays(2026))).toContain("2026-10-04");

        expect(dates(spainHolidays(2026))).toContain("2026-04-03");
        expect(dates(spainHolidays(2026))).toContain("2026-10-12");

        expect(dates(netherlandsHolidays(2014))).toContain("2014-04-26");
        expect(dates(netherlandsHolidays(2025))).toContain("2025-04-26");
        expect(dates(netherlandsHolidays(2026))).toContain("2026-04-27");

        expect(dates(brazilHolidays(2023))).not.toContain("2023-11-20");
        expect(dates(brazilHolidays(2024))).toContain("2024-11-20");
        expect(dates(brazilHolidays(2026))).toContain("2026-04-03");

        expect(dates(mexicoHolidays(2024))).not.toContain("2024-06-02");
        expect(dates(mexicoHolidays(2018))).toContain("2018-12-01");
        expect(dates(mexicoHolidays(2024))).toContain("2024-10-01");
        expect(dates(mexicoHolidays(2026))).toContain("2026-02-02");
        expect(dates(mexicoHolidays(2026))).not.toContain("2026-10-01");

        expect(dates(southAfricaHolidays(2024))).toContain("2024-06-17");
        expect(dates(southAfricaHolidays(2025))).toContain("2025-04-28");
        expect(dates(southAfricaHolidays(2026))).toContain("2026-08-10");
    });
});

function dates(
    holidays: { date: string | number | Date; name?: string }[] | undefined,
): string[] {
    return (holidays ?? []).map((holiday) => String(holiday.date));
}
