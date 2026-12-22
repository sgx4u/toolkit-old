/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "getUnitedStatesHolidayRules",
        path: "dist/index.js",
        import: "{ getUnitedStatesHolidayRules }",
        limit: "0.42 kB",
        brotli: true,
    },
    {
        name: "unitedStatesHolidays",
        path: "dist/index.js",
        import: "{ unitedStatesHolidays }",
        limit: "3.26 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "6.95 kB", brotli: true },
];

export default sizeLimitConfig;
