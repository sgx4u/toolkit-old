/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "isPhoneNumber",
        path: "dist/index.js",
        import: "{ isPhoneNumber }",
        limit: "28.24 kB",
        brotli: true,
    },
    {
        name: "formatPhoneNumber",
        path: "dist/index.js",
        import: "{ formatPhoneNumber }",
        limit: "35.72 kB",
        brotli: true,
    },
    {
        name: "parsePhoneNumber",
        path: "dist/index.js",
        import: "{ parsePhoneNumber }",
        limit: "29.31 kB",
        brotli: true,
    },
    {
        name: "formatPartialPhoneNumber",
        path: "dist/index.js",
        import: "{ formatPartialPhoneNumber }",
        limit: "38.16 kB",
        brotli: true,
    },
    {
        name: "findPhoneNumbers",
        path: "dist/index.js",
        import: "{ findPhoneNumbers }",
        limit: "29.68 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "40.68 kB", brotli: true },
];

export default sizeLimitConfig;
