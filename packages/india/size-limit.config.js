/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "parseGstin",
        path: "dist/index.js",
        import: "{ parseGstin }",
        limit: "0.83 kB",
        brotli: true,
    },
    {
        name: "parsePan",
        path: "dist/index.js",
        import: "{ parsePan }",
        limit: "0.22 kB",
        brotli: true,
    },
    {
        name: "getPinCodeRegion",
        path: "dist/index.js",
        import: "{ getPinCodeRegion }",
        limit: "0.43 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "1.18 kB", brotli: true },
];

export default sizeLimitConfig;
