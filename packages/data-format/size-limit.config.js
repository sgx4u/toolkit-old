/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "parseCsv",
        path: "dist/index.js",
        import: "{ parseCsv }",
        limit: "0.61 kB",
        brotli: true,
    },
    {
        name: "formatCsv",
        path: "dist/index.js",
        import: "{ formatCsv }",
        limit: "0.55 kB",
        brotli: true,
    },
    {
        name: "parseDotenv",
        path: "dist/index.js",
        import: "{ parseDotenv }",
        limit: "1.34 kB",
        brotli: true,
    },
    {
        name: "parseLogfmt",
        path: "dist/index.js",
        import: "{ parseLogfmt }",
        limit: "0.37 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "3.03 kB", brotli: true },
];

export default sizeLimitConfig;
