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
        limit: "4.13 kB",
        brotli: true,
    },
    {
        name: "findProfanity",
        path: "dist/index.js",
        import: "{ findProfanity }",
        limit: "2.06 kB",
        brotli: true,
    },
    {
        name: "extractKeyPhrases",
        path: "dist/index.js",
        import: "{ extractKeyPhrases }",
        limit: "12.12 kB",
        brotli: true,
    },
    {
        name: "removeStopWords",
        path: "dist/index.js",
        import: "{ removeStopWords }",
        limit: "8.32 kB",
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
        limit: "351.96 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "406.93 kB", brotli: true },
];

export default sizeLimitConfig;
