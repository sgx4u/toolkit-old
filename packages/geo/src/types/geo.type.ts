/** A place on the earth in degrees. */
export type CoordinateType = {
    /** Degrees north of the equator, from -90 to 90. South is negative. */
    latitude: number;
    /**
     * Degrees east of Greenwich. West is negative. A value outside -180 to 180
     * is wrapped into that range.
     */
    longitude: number;
};

/**
 * A rectangle of latitudes and longitudes. A box over the antimeridian has
 * `west` greater than `east`.
 */
export type BoundingBoxType = {
    /** Lowest latitude, from -90 to `north`. */
    south: number;
    /** Longitude of the western side, from -180 to 180. */
    west: number;
    /** Highest latitude, from `south` to 90. */
    north: number;
    /** Longitude of the eastern side, from -180 to 180. */
    east: number;
};

/** A unit of length. */
export type DistanceUnitType =
    "meters" | "kilometers" | "miles" | "nauticalMiles" | "feet" | "yards";

/**
 * An area: one ring of corners, a list of rings (the outline and then its
 * holes), or a list of such polygons. A ring may repeat its first corner at
 * the end or leave it out.
 */
export type PolygonType =
    CoordinateType[] | CoordinateType[][] | CoordinateType[][][];
