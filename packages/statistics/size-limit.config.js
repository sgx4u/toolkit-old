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
        limit: "0.94 kB",
        brotli: true,
    },
    {
        name: "getPercentileRank",
        path: "dist/index.js",
        import: "{ getPercentileRank }",
        limit: "0.26 kB",
        brotli: true,
    },
    {
        name: "getProportionInterval",
        path: "dist/index.js",
        import: "{ getProportionInterval }",
        limit: "0.61 kB",
        brotli: true,
    },
    {
        name: "downsampleSeries",
        path: "dist/index.js",
        import: "{ downsampleSeries }",
        limit: "0.45 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "3.52 kB", brotli: true },
];

export default sizeLimitConfig;
