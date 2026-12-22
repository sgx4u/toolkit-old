/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "parseLinkHeader",
        path: "dist/index.js",
        import: "{ parseLinkHeader }",
        limit: "0.99 kB",
        brotli: true,
    },
    {
        name: "negotiateLanguage",
        path: "dist/index.js",
        import: "{ negotiateLanguage }",
        limit: "0.93 kB",
        brotli: true,
    },
    {
        name: "getRateLimitReset",
        path: "dist/index.js",
        import: "{ getRateLimitReset }",
        limit: "0.9 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "2.64 kB", brotli: true },
];

export default sizeLimitConfig;
