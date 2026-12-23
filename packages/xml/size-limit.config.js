/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "findXmlElements",
        path: "dist/index.js",
        import: "{ findXmlElements }",
        limit: "0.29 kB",
        brotli: true,
    },
    {
        name: "formatXml",
        path: "dist/index.js",
        import: "{ formatXml }",
        limit: "1.17 kB",
        brotli: true,
    },
    {
        name: "parseXml",
        path: "dist/index.js",
        import: "{ parseXml }",
        limit: "1.84 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "2.69 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
