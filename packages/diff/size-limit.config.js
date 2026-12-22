/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "diffText",
        path: "dist/index.js",
        import: "{ diffText }",
        limit: "0.78 kB",
        brotli: true,
    },
    {
        name: "formatUnifiedDiff",
        path: "dist/index.js",
        import: "{ formatUnifiedDiff }",
        limit: "1.15 kB",
        brotli: true,
    },
    {
        name: "applyUnifiedDiff",
        path: "dist/index.js",
        import: "{ applyUnifiedDiff }",
        limit: "2.75 kB",
        brotli: true,
    },
    {
        name: "revertUnifiedDiff",
        path: "dist/index.js",
        import: "{ revertUnifiedDiff }",
        limit: "2.75 kB",
        brotli: true,
    },
    {
        name: "getDiffRows",
        path: "dist/index.js",
        import: "{ getDiffRows }",
        limit: "1.71 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "4.57 kB", brotli: true },
];

export default sizeLimitConfig;
