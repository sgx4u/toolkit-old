/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "parseYaml",
        path: "dist/index.js",
        import: "{ parseYaml }",
        limit: "5.46 kB",
        brotli: true,
    },
    {
        name: "parseYamlDocuments",
        path: "dist/index.js",
        import: "{ parseYamlDocuments }",
        limit: "5.45 kB",
        brotli: true,
    },
    {
        name: "formatYaml",
        path: "dist/index.js",
        import: "{ formatYaml }",
        limit: "0.84 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "6.16 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
