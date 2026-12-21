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
        name: "isPhoneNumber",
        path: "dist/index.js",
        import: "{ isPhoneNumber }",
        limit: "28.14 kB",
        brotli: true,
    },
    {
        name: "isTaxId",
        path: "dist/index.js",
        import: "{ isTaxId }",
        limit: "11.21 kB",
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
        name: "getPasswordStrength",
        path: "dist/index.js",
        import: "{ getPasswordStrength }",
        limit: "38.16 kB",
        brotli: true,
    },
    {
        name: "isCommonPassword",
        path: "dist/index.js",
        import: "{ isCommonPassword }",
        limit: "35.7 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "106.26 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
