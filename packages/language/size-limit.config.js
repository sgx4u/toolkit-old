/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "getOrdinal",
        path: "dist/index.js",
        import: "{ getOrdinal }",
        limit: "0.17 kB",
        brotli: true,
    },
    {
        name: "pluralize",
        path: "dist/index.js",
        import: "{ pluralize }",
        limit: "2.45 kB",
        brotli: true,
    },
    {
        name: "removeStopWords",
        path: "dist/index.js",
        import: "{ removeStopWords }",
        limit: "8.26 kB",
        brotli: true,
    },
    {
        name: "countSyllables",
        path: "dist/index.js",
        import: "{ countSyllables }",
        limit: "31.75 kB",
        brotli: true,
    },
    {
        name: "detectLanguage",
        path: "dist/index.js",
        import: "{ detectLanguage }",
        limit: "351.7 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "401.95 kB", brotli: true },
];

export default sizeLimitConfig;
