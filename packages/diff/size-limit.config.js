/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "diffText",
        path: "dist/index.js",
        import: "{ diffText }",
        limit: "0.77 kB",
        brotli: true,
    },
    {
        name: "formatUnifiedDiff",
        path: "dist/index.js",
        import: "{ formatUnifiedDiff }",
        limit: "1.12 kB",
        brotli: true,
    },
    {
        name: "applyUnifiedDiff",
        path: "dist/index.js",
        import: "{ applyUnifiedDiff }",
        limit: "3.4 kB",
        brotli: true,
    },
    {
        name: "revertUnifiedDiff",
        path: "dist/index.js",
        import: "{ revertUnifiedDiff }",
        limit: "3.4 kB",
        brotli: true,
    },
    {
        name: "getDiffRows",
        path: "dist/index.js",
        import: "{ getDiffRows }",
        limit: "1.63 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "5.28 kB", brotli: true },
];

export default sizeLimitConfig;
