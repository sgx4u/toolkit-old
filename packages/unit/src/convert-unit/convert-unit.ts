import {
    addPrecise,
    dividePrecise,
    multiplyPrecise,
    subtractPrecise,
} from "@sgx4u/number-toolkit";
import type { ConvertUnitArgumentsType } from "./convert-unit.type.js";
import type { UnitDefinitionType } from "../data/units.data.js";
import type { UnitType } from "../types/unit.type.js";
import { UNITS } from "../data/units.data.js";

/** A temperature unit's definition. */
type TemperatureDefinitionType = Extract<
    UnitDefinitionType,
    { kind: "temperature" }
>;

/** The definition of a unit that is a ratio of its base unit. */
type RatioDefinitionType = Exclude<
    UnitDefinitionType,
    TemperatureDefinitionType
>;

/**
 * Converts a measure from one unit to another, such as miles to kilometers or
 * Celsius to Fahrenheit.
 *
 * It converts length, area, volume, mass, temperature, speed, pressure,
 * energy, power and fuel use, with the exact factors of the standards. The
 * arithmetic is decimal, so 36.6 °C is `97.88` °F. The result is not rounded,
 * and it can be off in its last digit or two. When one unit is a short decimal
 * number of the other, as 640 acres are a square mile, the value is multiplied
 * or divided by that number once.
 * A value that is not finite, two units that measure different things, or a
 * result too large for a number gives `undefined`. So does 0 when the
 * conversion divides by it: 0 L/100 km has no value in miles per gallon.
 *
 * @example
 * convertUnit({ value: 36.6, from: "celsius", to: "fahrenheit" }) // 97.88
 * convertUnit({ value: 5, from: "mile", to: "kilometer" }) // 8.04672
 * convertUnit({ value: 8, from: "liter-per-100-kilometer", to: "kilometer-per-liter" }) // 12.5
 * @see {@link splitUnit} Writes one measure in several units, such as feet and inches.
 */
export function convertUnit<From extends UnitType>({
    value,
    from,
    to,
}: ConvertUnitArgumentsType<From>): number | undefined {
    // Names read from outside may not be units, such as "feet" or "toString".
    if (!Object.hasOwn(UNITS, from) || !Object.hasOwn(UNITS, to)) {
        return undefined;
    }

    const source = UNITS[from];
    const target = UNITS[to];
    if (source.kind !== target.kind || !Number.isFinite(value)) {
        return undefined;
    }
    if ((from as UnitType) === to) return value;

    if (source.kind === "temperature") {
        return convertTemperature(
            value,
            source,
            target as TemperatureDefinitionType,
        );
    }

    return convertRatio(value, source, target as RatioDefinitionType);
}

/** Moves to the freezing point of water, rescales, and moves back. */
function convertTemperature(
    value: number,
    source: TemperatureDefinitionType,
    target: TemperatureDefinitionType,
): number | undefined {
    // One division at the end, so only one result is ever rounded.
    const scaled = multiplyPrecise({ first: value, second: source.size });
    const offset = subtractPrecise({
        first: multiplyPrecise({
            first: target.freezing,
            second: target.size,
        })!,
        second: multiplyPrecise({
            first: source.freezing,
            second: source.size,
        })!,
    })!;
    const moved =
        scaled === undefined
            ? undefined
            : addPrecise({ first: scaled, second: offset });

    return moved === undefined
        ? undefined
        : dividePrecise({ first: moved, second: target.size });
}

/** Multiplies and divides by the factors of the two units. */
function convertRatio(
    value: number,
    source: RatioDefinitionType,
    target: RatioDefinitionType,
): number | undefined {
    const top = multiplyPrecise({
        first: source.factor,
        second: target.divisor ?? 1,
    })!;
    const bottom = multiplyPrecise({
        first: source.divisor ?? 1,
        second: target.factor,
    })!;
    // A unit such as L/100 km goes down when the others go up.
    const isSourceInverse = source.isInverse === true;
    if (isSourceInverse !== (target.isInverse === true)) {
        const [dividend, divisor] = isSourceInverse
            ? [top, bottom]
            : [bottom, top];
        const quotient = divideExactly(dividend, divisor);
        if (quotient !== undefined) {
            return dividePrecise({ first: quotient, second: value });
        }

        const product = multiplyPrecise({
            first: value,
            second: divisor,
        });

        return product === undefined
            ? undefined
            : dividePrecise({ first: dividend, second: product });
    }

    // One step with an exact number, so only the result is ever rounded.
    const times = divideExactly(top, bottom);
    if (times !== undefined) {
        return multiplyPrecise({ first: value, second: times });
    }
    const parts = divideExactly(bottom, top);
    if (parts !== undefined) {
        return dividePrecise({ first: value, second: parts });
    }

    const product = multiplyPrecise({ first: value, second: top });

    return product === undefined
        ? undefined
        : dividePrecise({ first: product, second: bottom });
}

/**
 * Divides two factors, or gives `undefined` when the quotient has no short
 * decimal form, so that it would have to be rounded.
 */
function divideExactly(dividend: number, divisor: number): number | undefined {
    const quotient = dividePrecise({ first: dividend, second: divisor })!;
    const isExact =
        Number(quotient.toPrecision(12)) === quotient &&
        multiplyPrecise({ first: quotient, second: divisor }) === dividend;

    return isExact ? quotient : undefined;
}
