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
        limit: "3.38 kB",
        brotli: true,
    },
    {
        name: "findConfusableColors",
        path: "dist/index.js",
        import: "{ findConfusableColors }",
        limit: "4.69 kB",
        brotli: true,
    },
    {
        name: "convertColor",
        path: "dist/index.js",
        import: "{ convertColor }",
        limit: "3.71 kB",
        brotli: true,
    },
    {
        name: "mixColors",
        path: "dist/index.js",
        import: "{ mixColors }",
        limit: "3.85 kB",
        brotli: true,
    },
    {
        name: "createShades",
        path: "dist/index.js",
        import: "{ createShades }",
        limit: "3.64 kB",
        brotli: true,
    },
    {
        name: "getColorName",
        path: "dist/index.js",
        import: "{ getColorName }",
        limit: "4.07 kB",
        brotli: true,
    },
    {
        name: "getDominantColors",
        path: "dist/index.js",
        import: "{ getDominantColors }",
        limit: "0.77 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "8.22 kB", brotli: true },
];

export default sizeLimitConfig;
