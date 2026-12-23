/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "getCountry",
        path: "dist/index.js",
        import: "{ getCountry }",
        limit: "7.05 kB",
        brotli: true,
    },
    {
        name: "getCountryFlag",
        path: "dist/index.js",
        import: "{ getCountryFlag }",
        limit: "0.1 kB",
        brotli: true,
    },
    {
        name: "getCurrency",
        path: "dist/index.js",
        import: "{ getCurrency }",
        limit: "2.45 kB",
        brotli: true,
    },
    {
        name: "getLanguage",
        path: "dist/index.js",
        import: "{ getLanguage }",
        limit: "3.3 kB",
        brotli: true,
    },
    {
        name: "getSubdivisions",
        path: "dist/index.js",
        import: "{ getSubdivisions }",
        limit: "42.28 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "50.71 kB", brotli: true },
];

export default sizeLimitConfig;
