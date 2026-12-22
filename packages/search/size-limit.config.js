/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "rankTexts",
        path: "dist/index.js",
        import: "{ rankTexts }",
        limit: "0.9 kB",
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
    {
        name: "searchItems",
        path: "dist/index.js",
        import: "{ searchItems }",
        limit: "2.2 kB",
        brotli: true,
    },
    {
        name: "matchesSearchQuery",
        path: "dist/index.js",
        import: "{ matchesSearchQuery }",
        limit: "0.74 kB",
        brotli: true,
    },
    {
        name: "findQuote",
        path: "dist/index.js",
        import: "{ findQuote }",
        limit: "0.47 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "5.16 kB", brotli: true },
];

export default sizeLimitConfig;
