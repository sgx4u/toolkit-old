/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "isAscii",
        path: "dist/index.js",
        import: "{ isAscii }",
        limit: "2.23 kB",
        brotli: true,
    },
    {
        name: "isEmail",
        path: "dist/index.js",
        import: "{ isEmail }",
        limit: "5.23 kB",
        brotli: true,
    },
    {
        name: "isUuid",
        path: "dist/index.js",
        import: "{ isUuid }",
        limit: "5.48 kB",
        brotli: true,
    },
    {
        name: "isIban",
        path: "dist/index.js",
        import: "{ isIban }",
        limit: "2.79 kB",
        brotli: true,
    },
    {
        name: "isPhoneNumber",
        path: "dist/index.js",
        import: "{ isPhoneNumber }",
        limit: "30.39 kB",
        brotli: true,
    },
    {
        name: "isTaxId",
        path: "dist/index.js",
        import: "{ isTaxId }",
        limit: "13.51 kB",
        brotli: true,
    },
    {
        name: "isNationalId",
        path: "dist/index.js",
        import: "{ isNationalId }",
        limit: "10.05 kB",
        brotli: true,
    },
    {
        name: "isCommonPassword",
        path: "dist/index.js",
        import: "{ isCommonPassword }",
        limit: "27.56 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "92.34 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
