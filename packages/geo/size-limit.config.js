/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "getDistance",
        path: "dist/index.js",
        import: "{ getDistance }",
        limit: "1.3 kB",
        brotli: true,
    },
    {
        name: "isPointInPolygon",
        path: "dist/index.js",
        import: "{ isPointInPolygon }",
        limit: "1.06 kB",
        brotli: true,
    },
    {
        name: "getGeohashRanges",
        path: "dist/index.js",
        import: "{ getGeohashRanges }",
        limit: "1.24 kB",
        brotli: true,
    },
    {
        name: "parseCoordinate",
        path: "dist/index.js",
        import: "{ parseCoordinate }",
        limit: "0.84 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "8.48 kB", brotli: true },
];

export default sizeLimitConfig;
