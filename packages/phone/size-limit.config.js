/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "isPhoneNumber",
        path: "dist/index.js",
        import: "{ isPhoneNumber }",
        limit: "28.16 kB",
        brotli: true,
    },
    {
        name: "formatPhoneNumber",
        path: "dist/index.js",
        import: "{ formatPhoneNumber }",
        limit: "35.62 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "35.67 kB", brotli: true },
];

export default sizeLimitConfig;
