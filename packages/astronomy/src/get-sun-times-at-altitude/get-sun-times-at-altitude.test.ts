import { describe, expect, it } from "vitest";
import { getSunTimesAtAltitude } from "./get-sun-times-at-altitude.js";
import { getSunPosition } from "../get-sun-position/get-sun-position.js";
import { getSunTimes } from "../get-sun-times/get-sun-times.js";

const newYork = {
    date: "2024-06-21T12:00:00Z",
    location: { latitude: 40.7, longitude: -74 },
    timeZone: "America/New_York",
};

describe("getSunTimesAtAltitude", () => {
    it.each([6, -4, -12, -18])("finds the sun at %s degrees", (altitude) => {
        const times = getSunTimesAtAltitude({ ...newYork, altitude });

        for (const date of [times!.rising!, times!.setting!]) {
            expect(
                getSunPosition({ date, location: newYork.location })?.altitude,
            ).toBeCloseTo(altitude, 2);
        }
    });

    it("gives the instants of getSunTimes at their altitudes", () => {
        const named = getSunTimes(newYork);

        const horizon = getSunTimesAtAltitude({ ...newYork, altitude: -0.833 });
        const civil = getSunTimesAtAltitude({ ...newYork, altitude: -6 });

        expect(horizon).toEqual({
            rising: named?.sunrise,
            setting: named?.sunset,
        });
        expect(civil).toEqual({
            rising: named?.civilDawn,
            setting: named?.civilDusk,
        });
    });

    it("leaves both out when the sun does not cross the altitude", () => {
        const london = { latitude: 51.5, longitude: 0 };

        expect(
            getSunTimesAtAltitude({
                date: "2026-06-21T12:00:00Z",
                location: london,
                altitude: -18,
                timeZone: "UTC",
            }),
        ).toEqual({});
        expect(
            getSunTimesAtAltitude({
                date: "2026-06-21T12:00:00Z",
                location: london,
                altitude: 80,
                timeZone: "UTC",
            }),
        ).toEqual({});
    });

    it.each([91, -91, Number.NaN])(
        "returns undefined for an altitude of %s",
        (altitude) => {
            expect(
                getSunTimesAtAltitude({ ...newYork, altitude }),
            ).toBeUndefined();
        },
    );

    it("returns undefined for a date or location it cannot use", () => {
        expect(
            getSunTimesAtAltitude({ ...newYork, date: "nope", altitude: 6 }),
        ).toBeUndefined();
        expect(
            getSunTimesAtAltitude({
                ...newYork,
                location: { latitude: 0, longitude: 181 },
                altitude: 6,
            }),
        ).toBeUndefined();
    });
});
