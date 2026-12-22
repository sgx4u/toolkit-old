/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "parseColor",
        path: "dist/index.js",
        import: "{ parseColor }",
        limit: "2.6 kB",
        brotli: true,
    },
    {
        name: "formatColor",
        path: "dist/index.js",
        import: "{ formatColor }",
        limit: "3.35 kB",
        brotli: true,
    },
    {
        name: "findConfusableColors",
        path: "dist/index.js",
        import: "{ findConfusableColors }",
        limit: "4.66 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "5.57 kB", brotli: true },
];

export default sizeLimitConfig;
