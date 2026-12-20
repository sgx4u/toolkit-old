/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "isAscii",
        path: "dist/index.js",
        import: "{ isAscii }",
        limit: "0.09 kB",
        brotli: true,
    },
    {
        name: "isEmail",
        path: "dist/index.js",
        import: "{ isEmail }",
        limit: "3.01 kB",
        brotli: true,
    },
    {
        name: "isUuid",
        path: "dist/index.js",
        import: "{ isUuid }",
        limit: "3.24 kB",
        brotli: true,
    },
    {
        name: "isIban",
        path: "dist/index.js",
        import: "{ isIban }",
        limit: "0.61 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "13.02 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
