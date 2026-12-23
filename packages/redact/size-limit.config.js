/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "maskEmail",
        path: "dist/index.js",
        import: "{ maskEmail }",
        limit: "0.88 kB",
        brotli: true,
    },
    {
        name: "redactSecrets",
        path: "dist/index.js",
        import: "{ redactSecrets }",
        limit: "2.27 kB",
        brotli: true,
    },
    {
        name: "redactText",
        path: "dist/index.js",
        import: "{ redactText }",
        limit: "52.06 kB",
        brotli: true,
    },
    {
        name: "redactObject",
        path: "dist/index.js",
        import: "{ redactObject }",
        limit: "54.32 kB",
        brotli: true,
    },
    {
        name: "redactUrl",
        path: "dist/index.js",
        import: "{ redactUrl }",
        limit: "3.12 kB",
        brotli: true,
    },
    {
        name: "anonymizeIpAddress",
        path: "dist/index.js",
        import: "{ anonymizeIpAddress }",
        limit: "3.91 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "55.89 kB", brotli: true },
];

export default sizeLimitConfig;
