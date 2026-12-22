/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "rankTexts",
        path: "dist/index.js",
        import: "{ rankTexts }",
        limit: "0.62 kB",
        brotli: true,
    },
    {
        name: "findFuzzyMatches",
        path: "dist/index.js",
        import: "{ findFuzzyMatches }",
        limit: "1.38 kB",
        brotli: true,
    },
    {
        name: "fuseRankings",
        path: "dist/index.js",
        import: "{ fuseRankings }",
        limit: "0.36 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "3.39 kB", brotli: true },
];

export default sizeLimitConfig;
