/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "getMoonPhase",
        path: "dist/index.js",
        import: "{ getMoonPhase }",
        limit: "2.39 kB",
        brotli: true,
    },
    {
        name: "getSunTimes",
        path: "dist/index.js",
        import: "{ getSunTimes }",
        limit: "3.4 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "3.58 kB", brotli: true },
];

export default sizeLimitConfig;
