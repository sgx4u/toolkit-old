/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "roundNumber",
        path: "dist/index.js",
        import: "{ roundNumber }",
        limit: "0.39 kB",
        brotli: true,
    },
    {
        name: "parseLocaleNumber",
        path: "dist/index.js",
        import: "{ parseLocaleNumber }",
        limit: "0.94 kB",
        brotli: true,
    },
    {
        name: "allocateByWeights",
        path: "dist/index.js",
        import: "{ allocateByWeights }",
        limit: "0.65 kB",
        brotli: true,
    },
    {
        name: "parseCompactNumber",
        path: "dist/index.js",
        import: "{ parseCompactNumber }",
        limit: "1.69 kB",
        brotli: true,
    },
    {
        name: "evaluateExpression",
        path: "dist/index.js",
        import: "{ evaluateExpression }",
        limit: "1.33 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "7.85 kB", brotli: true },
];

export default sizeLimitConfig;
