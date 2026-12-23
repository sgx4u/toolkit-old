import { wgs84Flattening, wgs84Radius } from "../constants/earth.constants.js";
import type { CoordinateType } from "../types/geo.type.js";
import { readRadians } from "./sphere.util.js";

/** Polar radius of the ellipsoid in meters. */
const polarRadius = wgs84Radius * (1 - wgs84Flattening);

/** Second eccentricity squared. */
const secondEccentricity =
    (wgs84Radius * wgs84Radius - polarRadius * polarRadius) /
    (polarRadius * polarRadius);

/** Nodes and weights of 10-point Gauss-Legendre quadrature, one half. */
const quadrature: [node: number, weight: number][] = [
    [0.148874338981631, 0.295524224714753],
    [0.433395394129247, 0.269266719309996],
    [0.679409568299024, 0.219086362515982],
    [0.865063366688985, 0.149451349150581],
    [0.973906528517172, 0.066671344308688],
];

/** The two latitudes on the auxiliary sphere, as sines and cosines. */
type EndsType = {
    firstSine: number;
    firstCosine: number;
    secondSine: number;
    secondCosine: number;
};

/** What a geodesic leaving the first point on one azimuth comes to. */
type ShotType = {
    /** Longitude it has covered when it reaches the second latitude. */
    longitude: number;
    /** Its length in meters. */
    length: number;
};

/**
 * The length of the shortest path between two points on the WGS 84 ellipsoid,
 * in meters.
 *
 * It follows Karney's method (2013): the points are turned so that the
 * longitude a geodesic covers grows with its starting azimuth, and the azimuth
 * is found by root finding inside a bracket, so it also ends for opposite
 * points. The two integrals are computed by quadrature.
 */
export function getGeodesicLength(
    from: CoordinateType,
    to: CoordinateType,
): number {
    const isFromOuter = Math.abs(from.latitude) >= Math.abs(to.latitude);
    const first = isFromOuter ? from : to;
    const second = isFromOuter ? to : from;
    const sign = first.latitude > 0 ? -1 : 1;
    const difference = Math.abs(to.longitude - from.longitude);
    // Every longitude is the same place at a pole.
    const target =
        Math.abs(first.latitude) === 90
            ? 0
            : readRadians(difference > 180 ? 360 - difference : difference);
    const onEquator = first.latitude === 0;
    if (onEquator && target <= (1 - wgs84Flattening) * Math.PI) {
        return wgs84Radius * target;
    }
    const [firstSine, firstCosine] = getReduced(sign * first.latitude);
    const [secondSine, secondCosine] = getReduced(sign * second.latitude);
    const ends = {
        // A hair south of the equator, so the geodesic leaves southwards.
        firstSine: onEquator ? -1e-150 : firstSine,
        firstCosine,
        secondSine,
        secondCosine,
    };
    if (target === 0) return shoot(ends, 0).length;
    if (target === Math.PI && !onEquator) return shoot(ends, Math.PI).length;

    return shoot(ends, findAzimuth(ends, target)).length;
}

/** Sine and cosine of the reduced latitude of a latitude in degrees. */
function getReduced(latitude: number): [sine: number, cosine: number] {
    const radians = readRadians(latitude);
    const sine = (1 - wgs84Flattening) * Math.sin(radians);
    const cosine = Math.max(1e-150, Math.cos(radians));
    const length = Math.hypot(sine, cosine);

    return [sine / length, cosine / length];
}

/**
 * The starting azimuth whose geodesic covers `target` radians of longitude, by
 * regula falsi with a bisection step every third turn.
 */
function findAzimuth(ends: EndsType, target: number): number {
    let low = 0;
    let high = Math.PI;
    let lowError = -target;
    let highError = Math.PI - target;
    let azimuth = Math.PI / 2;
    for (let turn = 0; turn < 200 && high - low > 1e-15; turn += 1) {
        const guess = low - (lowError * (high - low)) / (highError - lowError);
        azimuth =
            turn % 3 !== 2 && guess > low && guess < high
                ? guess
                : (low + high) / 2;
        const error = shoot(ends, azimuth).longitude - target;
        if (Math.abs(error) < 1e-14) break;
        if (error < 0) {
            low = azimuth;
            lowError = error;
            highError /= 2;
        } else {
            high = azimuth;
            highError = error;
            lowError /= 2;
        }
    }

    return azimuth;
}

/** Follows the geodesic that leaves the first point on `azimuth`. */
function shoot(ends: EndsType, azimuth: number): ShotType {
    const { firstSine, firstCosine, secondSine, secondCosine } = ends;
    const sine = Math.sin(azimuth);
    const cosine = Math.cos(azimuth);
    const equatorSine = sine * firstCosine;
    const equatorCosine = Math.hypot(cosine, sine * firstSine);
    const north = cosine * firstCosine;
    const secondNorth = Math.sqrt(
        Math.max(
            0,
            north * north +
                (secondCosine - firstCosine) * (secondCosine + firstCosine),
        ),
    );
    const start = Math.atan2(firstSine, north);
    const arc = getTurn([firstSine, north], [secondSine, secondNorth]);
    const sphereLongitude = getTurn(
        [equatorSine * firstSine, north],
        [equatorSine * secondSine, secondNorth],
    );
    const factor = secondEccentricity * equatorCosine * equatorCosine;
    let distance = 0;
    let correction = 0;
    for (const [node, weight] of quadrature) {
        for (const side of [-node, node]) {
            const position = Math.sin(start + (arc * (1 + side)) / 2);
            const root = Math.sqrt(1 + factor * position * position);
            distance += weight * root;
            correction +=
                (weight * (2 - wgs84Flattening)) /
                (1 + (1 - wgs84Flattening) * root);
        }
    }

    return {
        longitude:
            sphereLongitude -
            (wgs84Flattening * equatorSine * correction * arc) / 2,
        length: (polarRadius * distance * arc) / 2,
    };
}

/** The angle from 0 to π that turns the first direction into the second. */
function getTurn(
    [firstY, firstX]: [number, number],
    [secondY, secondX]: [number, number],
): number {
    const across = firstX * secondY - firstY * secondX;
    const along = firstX * secondX + firstY * secondY;

    return Math.atan2(Math.max(0, across), along);
}
