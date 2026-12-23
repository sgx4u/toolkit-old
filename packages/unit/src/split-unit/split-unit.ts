import {
    dividePrecise,
    multiplyPrecise,
    roundNumber,
    subtractPrecise,
} from "@sgx4u/number-toolkit";
import type {
    SplitUnitArgumentsType,
    SplittableUnitType,
    UnitPartType,
} from "./split-unit.type.js";
import type { SameKindUnitType, UnitType } from "../types/unit.type.js";
import { convertUnit } from "../convert-unit/convert-unit.js";
import { UNITS } from "../data/units.data.js";

/**
 * Writes one measure in several units, such as 182.6 cm as 5 ft 11.9 in.
 *
 * The parts come back from the largest unit to the smallest, one for every
 * unit of `into`, zeros included. The measure is rounded in the smallest unit
 * first, halves away from zero, so it is never 5 ft 12 in. A negative measure
 * gives no part above 0.
 *
 * Each larger unit of `into` must be a whole number, 2 or more, of the next
 * smaller one: a foot is 12 inches, but a meter is not a whole number of feet.
 * Otherwise no parts would both add up to the measure and stay below the next
 * unit, so the answer is `undefined`. Two units of the same size give it too.
 * So does a value that is not finite or too large, no unit in `into`, a name
 * that is not a unit, a unit that measures something else than `from`,
 * temperature, fuel use, or `fractionDigits` outside its range.
 *
 * @returns Parts you can pass to `Intl.NumberFormat` one by one, when `Intl`
 * knows their units.
 * @example
 * splitUnit({ value: 182.6, from: "centimeter", into: ["foot", "inch"] }) // [{ unit: "foot", value: 6 }, { unit: "inch", value: 0 }]
 * splitUnit({ value: 80, from: "kilogram", into: ["stone", "pound"] }) // [{ unit: "stone", value: 12 }, { unit: "pound", value: 8 }]
 * @see {@link convertUnit} Converts a measure to one unit.
 */
export function splitUnit<From extends SplittableUnitType>({
    value,
    from,
    into,
    fractionDigits = 0,
}: SplitUnitArgumentsType<From>):
    UnitPartType<SameKindUnitType<From>>[] | undefined {
    const units = sortBySize([...new Set(into)]);
    const smallest = units?.at(-1);
    if (
        smallest === undefined ||
        !Number.isInteger(fractionDigits) ||
        fractionDigits < 0
    ) {
        return undefined;
    }

    // `from` and `into` are of one kind, which `convertUnit` checks.
    const total = convertUnit({
        value: Math.abs(value),
        from: from as UnitType,
        to: smallest,
    });
    if (total === undefined) return undefined;

    const rounded = roundNumber({ value: total, precision: fractionDigits });
    if (rounded === undefined) return undefined;

    let rest = rounded;
    const amounts = units!.map((unit) => {
        if (unit === smallest) {
            return roundNumber({ value: rest, precision: fractionDigits })!;
        }
        const size = convertUnit({
            value: 1,
            from: unit as UnitType,
            to: smallest,
        })!;
        const count = Math.trunc(dividePrecise({ first: rest, second: size })!);
        rest = subtractPrecise({
            first: rest,
            second: multiplyPrecise({ first: count, second: size })!,
        })!;

        return count;
    });

    return units!.map((unit, index) => {
        const amount = amounts[index]!;

        // `|| 0` keeps a zero part from being -0.
        return { unit, value: (value < 0 ? -amount : amount) || 0 };
    });
}

/**
 * Orders units from the largest to the smallest, or gives `undefined` when
 * a name is not a unit, their amounts do not add up, they measure different
 * things, or one is not a whole number of the next.
 */
function sortBySize<Unit extends SameKindUnitType<SplittableUnitType>>(
    units: Unit[],
): Unit[] | undefined {
    if (!units.every((unit) => Object.hasOwn(UNITS, unit))) return undefined;

    const kind = UNITS[units[0]!]?.kind;
    const isSplittable = units.every(
        (unit) =>
            UNITS[unit].kind === kind &&
            kind !== "temperature" &&
            kind !== "fuel",
    );
    if (!isSplittable) return undefined;

    const sorted = units.sort(
        (first, second) => getSize(second) - getSize(first),
    );

    return sorted.every(
        (unit, index) => index === 0 || holdsWhole(sorted[index - 1]!, unit),
    )
        ? sorted
        : undefined;
}

/** Whether one `larger` is a whole number of `smaller`, 2 or more. */
function holdsWhole(
    larger: SameKindUnitType<SplittableUnitType>,
    smaller: SameKindUnitType<SplittableUnitType>,
): boolean {
    const count = convertUnit({
        value: 1,
        from: larger as UnitType,
        to: smaller,
    })!;

    return Number.isInteger(count) && count > 1;
}

/** How many base units one of a unit is. */
function getSize(unit: SameKindUnitType<SplittableUnitType>): number {
    const definition = UNITS[unit];

    return definition.kind === "temperature"
        ? 0
        : definition.factor / (definition.divisor ?? 1);
}
