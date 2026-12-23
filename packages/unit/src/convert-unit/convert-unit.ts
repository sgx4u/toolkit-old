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
 * arithmetic is decimal, so 36.6 °C is `97.88` °F. The result is not rounded;
 * one with more digits than a number holds can be off in its last digit.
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
    const source = UNITS[from];
    const target = UNITS[to];
    // A name the types do not allow has no definition.
    if (
        source === undefined ||
        source.kind !== target?.kind ||
        !Number.isFinite(value)
    ) {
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
        const product = multiplyPrecise({
            first: value,
            second: isSourceInverse ? bottom : top,
        });

        return product === undefined
            ? undefined
            : dividePrecise({
                  first: isSourceInverse ? top : bottom,
                  second: product,
              });
    }

    const product = multiplyPrecise({ first: value, second: top });

    return product === undefined
        ? undefined
        : dividePrecise({ first: product, second: bottom });
}
