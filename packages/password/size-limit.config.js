/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "isStrongPassword",
        path: "dist/index.js",
        import: "{ isStrongPassword }",
        limit: "0.29 kB",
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
        name: "getPasswordStrength",
        path: "dist/index.js",
        import: "{ getPasswordStrength }",
        limit: "38.39 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "38.64 kB", brotli: true },
];

export default sizeLimitConfig;
