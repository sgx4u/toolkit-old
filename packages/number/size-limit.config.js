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
        limit: "0.79 kB",
        brotli: true,
    },
    {
        name: "allocateByWeights",
        path: "dist/index.js",
        import: "{ allocateByWeights }",
        limit: "0.65 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "4.88 kB", brotli: true },
];

export default sizeLimitConfig;
