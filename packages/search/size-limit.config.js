/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "rankTexts",
        path: "dist/index.js",
        import: "{ rankTexts }",
        limit: "0.95 kB",
        brotli: true,
    },
    {
        name: "findFuzzyMatches",
        path: "dist/index.js",
        import: "{ findFuzzyMatches }",
        limit: "1.42 kB",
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
        limit: "2.44 kB",
        brotli: true,
    },
    {
        name: "matchesSearchQuery",
        path: "dist/index.js",
        import: "{ matchesSearchQuery }",
        limit: "0.75 kB",
        brotli: true,
    },
    {
        name: "findQuote",
        path: "dist/index.js",
        import: "{ findQuote }",
        limit: "0.83 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "5.52 kB", brotli: true },
];

export default sizeLimitConfig;
