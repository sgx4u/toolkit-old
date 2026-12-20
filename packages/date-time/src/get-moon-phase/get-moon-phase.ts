import type { DateInputType } from "../types/date-input.type.js";
import type {
    MoonPhaseType,
    MoonPhaseNameType,
} from "../types/astronomy.type.js";
import { MILLISECONDS_PER_DAY } from "../constants/time.constant.js";
import { readDateInput } from "../utils/date-input.util.js";

const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
const synodicMonthDays = 29.530588853;

const phaseNames: readonly MoonPhaseNameType[] = [
    "new-moon",
    "waxing-crescent",
    "first-quarter",
    "waxing-gibbous",
    "full-moon",
    "waning-gibbous",
    "last-quarter",
    "waning-crescent",
];

/**
 * Returns the moon phase at an instant.
 *
 * `fraction` is the synodic phase in `[0, 1)`, measured from the
 * 2000-01-06 18:14 UTC new moon with a 29.530588853-day month. The eight
 * names split the cycle into equal parts centred on the four principal
 * phases. It is a mean-month model, so the phase is within about 0.6 day
 * of the true one, and the phase names can be a day early or late near
 * their boundaries. A `Date` or a timestamp is the instant it is. A
 * date-only string such as `"2026-11-26"` is midnight in the system time
 * zone, so it is a different instant on a machine in another zone. A value
 * that is not a real date gives `undefined`. The input is not mutated.
 *
 * @returns The fraction and the phase name, or `undefined` when `date` is not usable.
 * @example
 * getMoonPhase("2000-01-06T18:14:00.000Z")?.name // "new-moon"
 * getMoonPhase("2000-01-13T18:14:00.000Z")?.name // "first-quarter"
 * getMoonPhase("2000-01-21T12:36:00.000Z")?.name // "full-moon"
 * @see {@link getSunTimes} Returns sunrise, sunset, and solar noon.
 * @see {@link getSeason} Returns the season of a date.
 */
export function getMoonPhase(date: DateInputType): MoonPhaseType | undefined {
    const instant = readDateInput({ value: date });
    if (instant === undefined) return undefined;

    const elapsedDays =
        (instant.getTime() - knownNewMoon) / MILLISECONDS_PER_DAY;
    let fraction = (elapsedDays / synodicMonthDays) % 1;
    if (fraction < 0) {
        fraction += 1;
    }

    const shifted = (fraction + 1 / 16) % 1;
    const index = Math.floor(shifted * 8);
    return { fraction, name: phaseNames[index] as MoonPhaseNameType };
}
