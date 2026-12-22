/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "parseCsv",
        path: "dist/index.js",
        import: "{ parseCsv }",
        limit: "0.87 kB",
        brotli: true,
    },
    {
        name: "formatCsv",
        path: "dist/index.js",
        import: "{ formatCsv }",
        limit: "0.6 kB",
        brotli: true,
    },
    {
        name: "parseDotenv",
        path: "dist/index.js",
        import: "{ parseDotenv }",
        limit: "1.37 kB",
        brotli: true,
    },
    {
        name: "parseLogfmt",
        path: "dist/index.js",
        import: "{ parseLogfmt }",
        limit: "0.37 kB",
        brotli: true,
    },
    {
        name: "createCsvParseStream",
        path: "dist/index.js",
        import: "{ createCsvParseStream }",
        limit: "0.88 kB",
        brotli: true,
    },
    {
        name: "findCsvProblems",
        path: "dist/index.js",
        import: "{ findCsvProblems }",
        limit: "0.96 kB",
        brotli: true,
    },
    {
        name: "updateDotenv",
        path: "dist/index.js",
        import: "{ updateDotenv }",
        limit: "1.79 kB",
        brotli: true,
    },
    {
        name: "parseSubtitles",
        path: "dist/index.js",
        import: "{ parseSubtitles }",
        limit: "0.56 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "6.33 kB", brotli: true },
];

export default sizeLimitConfig;
