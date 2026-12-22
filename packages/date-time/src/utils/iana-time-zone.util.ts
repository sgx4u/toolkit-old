import {
    timeZoneAliasesByCountryText,
    timeZonesByCountryText,
} from "../data/iana-time-zones.data.js";

let zonesByCountry: ReadonlyMap<string, readonly string[]> | undefined;
let countryByZone: ReadonlyMap<string, string> | undefined;

/** The zones of each country, built on the first call and then kept. */
export function readZonesByCountry(): ReadonlyMap<string, readonly string[]> {
    zonesByCountry ??= parseCountryLines(timeZonesByCountryText);

    return zonesByCountry;
}

/** The country of each zone name and alias, built on the first call and then kept. */
export function readCountryByZone(): ReadonlyMap<string, string> {
    if (countryByZone !== undefined) return countryByZone;

    const countries = new Map<string, string>();
    for (const table of [
        parseCountryLines(timeZoneAliasesByCountryText),
        readZonesByCountry(),
    ]) {
        for (const [country, zones] of table) {
            for (const zone of zones) countries.set(zone, country);
        }
    }
    countryByZone = countries;

    return countries;
}

/** Reads `CC:zone,zone` lines into a map. */
function parseCountryLines(text: string): Map<string, readonly string[]> {
    return new Map(
        text
            .split("\n")
            .map((line) => [line.slice(0, 2), line.slice(3).split(",")]),
    );
}
