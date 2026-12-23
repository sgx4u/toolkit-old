import type {
    FuelUnitType,
    SameKindUnitType,
    TemperatureUnitType,
    UnitType,
} from "../types/unit.type.js";

/** A unit whose amounts add up: every unit but temperature and fuel use. */
export type SplittableUnitType = Exclude<
    UnitType,
    TemperatureUnitType | FuelUnitType
>;

export type SplitUnitArgumentsType<
    From extends SplittableUnitType = SplittableUnitType,
> = {
    /** The measure, in the unit `from`. */
    value: number;
    /** The unit of `value`. */
    from: From;
    /**
     * The units to write it in, at least one, each measuring the same thing as
     * `from`. Their order does not matter, and a repeated one counts once.
     */
    into: readonly SameKindUnitType<From>[];
    /**
     * Decimal places of the smallest unit, a whole number from 0 to 400.
     *
     * @defaultValue `0`
     */
    fractionDigits?: number;
};

/** One part of a split measure. */
export type UnitPartType<Unit extends UnitType = UnitType> = {
    /** The unit of this part. */
    unit: Unit;
    /** How many of the unit. Whole in every part but the last. */
    value: number;
};
