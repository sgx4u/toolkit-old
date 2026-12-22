/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "getMoonPhase",
        path: "dist/index.js",
        import: "{ getMoonPhase }",
        limit: "3.08 kB",
        brotli: true,
    },
    {
        name: "getSunTimes",
        path: "dist/index.js",
        import: "{ getSunTimes }",
        limit: "3.42 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "4.36 kB", brotli: true },
];

export default sizeLimitConfig;
