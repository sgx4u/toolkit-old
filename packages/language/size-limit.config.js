/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "getOrdinal",
        path: "dist/index.js",
        import: "{ getOrdinal }",
        limit: "0.39 kB",
        brotli: true,
    },
    {
        name: "pluralize",
        path: "dist/index.js",
        import: "{ pluralize }",
        limit: "3.01 kB",
        brotli: true,
    },
    {
        name: "findProfanity",
        path: "dist/index.js",
        import: "{ findProfanity }",
        limit: "1.88 kB",
        brotli: true,
    },
    {
        name: "extractKeyPhrases",
        path: "dist/index.js",
        import: "{ extractKeyPhrases }",
        limit: "11.28 kB",
        brotli: true,
    },
    {
        name: "removeStopWords",
        path: "dist/index.js",
        import: "{ removeStopWords }",
        limit: "8.46 kB",
        brotli: true,
    },
    {
        name: "countSyllables",
        path: "dist/index.js",
        import: "{ countSyllables }",
        limit: "31.98 kB",
        brotli: true,
    },
    {
        name: "detectLanguage",
        path: "dist/index.js",
        import: "{ detectLanguage }",
        limit: "351.65 kB",
        brotli: true,
    },
    { name: "root", path: "dist/index.js", limit: "404.96 kB", brotli: true },
];

export default sizeLimitConfig;
