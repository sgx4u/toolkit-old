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
        name: "getContrastRatio",
        path: "dist/index.js",
        import: "{ getContrastRatio }",
        limit: "2.85 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "7.36 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
