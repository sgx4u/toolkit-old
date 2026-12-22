/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "maskEmail",
        path: "dist/index.js",
        import: "{ maskEmail }",
        limit: "0.65 kB",
        brotli: true,
    },
    {
        name: "redactSecrets",
        path: "dist/index.js",
        import: "{ redactSecrets }",
        limit: "1.92 kB",
        brotli: true,
    },
    {
        name: "redactText",
        path: "dist/index.js",
        import: "{ redactText }",
        limit: "50.56 kB",
        brotli: true,
    },
    {
        name: "redactObject",
        path: "dist/index.js",
        import: "{ redactObject }",
        limit: "52.36 kB",
        brotli: true,
    },
    {
        name: "redactUrl",
        path: "dist/index.js",
        import: "{ redactUrl }",
        limit: "2.58 kB",
        brotli: true,
    },
    {
        name: "anonymizeIpAddress",
        path: "dist/index.js",
        import: "{ anonymizeIpAddress }",
        limit: "3.67 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "53.86 kB", brotli: true },
];

export default sizeLimitConfig;
