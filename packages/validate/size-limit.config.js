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
        name: "isTaxId",
        path: "dist/index.js",
        import: "{ isTaxId }",
        limit: "11.22 kB",
        brotli: true,
    },
    {
        name: "isNationalId",
        path: "dist/index.js",
        import: "{ isNationalId }",
        limit: "9.87 kB",
        brotli: true,
    },
    {
        name: "isVat",
        path: "dist/index.js",
        import: "{ isVat }",
        limit: "4.54 kB",
        brotli: true,
    },
    {
        name: "isPostalCode",
        path: "dist/index.js",
        import: "{ isPostalCode }",
        limit: "1.51 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "45.68 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
