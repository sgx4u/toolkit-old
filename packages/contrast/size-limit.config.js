/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "getContrastRatio",
        path: "dist/index.js",
        import: "{ getContrastRatio }",
        limit: "2.87 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "4.84 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
