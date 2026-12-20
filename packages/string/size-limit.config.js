/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "capitalize",
        path: "dist/index.js",
        import: "{ capitalize }",
        limit: "1.5 kB",
        brotli: true,
    },
    {
        name: "truncate",
        path: "dist/index.js",
        import: "{ truncate }",
        limit: "1.76 kB",
        brotli: true,
    },
    {
        name: "slugify",
        path: "dist/index.js",
        import: "{ slugify }",
        limit: "1.87 kB",
        brotli: true,
    },
    {
        name: "isEmail",
        path: "dist/index.js",
        import: "{ isEmail }",
        limit: "3.21 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "41.49 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
