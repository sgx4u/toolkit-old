import { describe, expect, it } from "vitest";
import { italyHolidays } from "../italy-holidays/italy-holidays.js";
import { polandHolidays } from "../poland-holidays/poland-holidays.js";
import { unitedKingdomHolidays } from "../united-kingdom-holidays/united-kingdom-holidays.js";

describe("one-off holidays", () => {
    it("lists 17 March in Italy for 2011 only", () => {
        expect(italyHolidays(2011)).toContainEqual({
            date: "2011-03-17",
            name: "Anniversary of the Unification of Italy",
        });
        expect(italyHolidays(2012)?.map(({ date }) => date)).not.toContain(
            "2012-03-17",
        );
    });

    it("lists 12 November in Poland for 2018 only", () => {
        expect(polandHolidays(2018)).toContainEqual({
            date: "2018-11-12",
            name: "Independence Centenary Holiday",
        });
        expect(polandHolidays(2019)?.map(({ date }) => date)).not.toContain(
            "2019-11-12",
        );
    });

    it("lists the royal wedding of 1973 in the United Kingdom", () => {
        expect(unitedKingdomHolidays(1973)).toContainEqual({
            date: "1973-11-14",
            name: "Royal wedding bank holiday",
        });
    });

    it("moves the 1977 spring holiday and adds the Silver Jubilee", () => {
        const holidays = unitedKingdomHolidays(1977);
        expect(holidays).toContainEqual({
            date: "1977-06-06",
            name: "Spring bank holiday",
        });
        expect(holidays).toContainEqual({
            date: "1977-06-07",
            name: "Silver Jubilee bank holiday",
        });
        expect(holidays?.map(({ date }) => date)).not.toContain("1977-05-30");
    });
});
