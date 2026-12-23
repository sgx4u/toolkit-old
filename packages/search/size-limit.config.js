/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "rankTexts",
        path: "dist/index.js",
        import: "{ rankTexts }",
        limit: "1.3 kB",
        brotli: true,
    },
    {
        name: "findFuzzyMatches",
        path: "dist/index.js",
        import: "{ findFuzzyMatches }",
        limit: "1.93 kB",
        brotli: true,
    },
    {
        name: "fuseRankings",
        path: "dist/index.js",
        import: "{ fuseRankings }",
        limit: "0.69 kB",
        brotli: true,
    },
    {
        name: "searchItems",
        path: "dist/index.js",
        import: "{ searchItems }",
        limit: "2.74 kB",
        brotli: true,
    },
    {
        name: "matchesSearchQuery",
        path: "dist/index.js",
        import: "{ matchesSearchQuery }",
        limit: "1.05 kB",
        brotli: true,
    },
    {
        name: "findQuote",
        path: "dist/index.js",
        import: "{ findQuote }",
        limit: "1.13 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "6.06 kB", brotli: true },
];

export default sizeLimitConfig;
