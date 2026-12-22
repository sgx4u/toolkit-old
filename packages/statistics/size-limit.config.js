/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "getMean",
        path: "dist/index.js",
        import: "{ getMean }",
        limit: "0.15 kB",
        brotli: true,
    },
    {
        name: "getPercentile",
        path: "dist/index.js",
        import: "{ getPercentile }",
        limit: "0.32 kB",
        brotli: true,
    },
    {
        name: "binItems",
        path: "dist/index.js",
        import: "{ binItems }",
        limit: "0.74 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "2.36 kB", brotli: true },
];

export default sizeLimitConfig;
