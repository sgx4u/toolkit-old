/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "stripBom",
        path: "dist/index.js",
        import: "{ stripBom }",
        limit: "0.24 kB",
        brotli: true,
    },
    {
        name: "capitalize",
        path: "dist/index.js",
        import: "{ capitalize }",
        limit: "0.67 kB",
        brotli: true,
    },
    {
        name: "truncate",
        path: "dist/index.js",
        import: "{ truncate }",
        limit: "0.94 kB",
        brotli: true,
    },
    {
        name: "slugify",
        path: "dist/index.js",
        import: "{ slugify }",
        limit: "1.09 kB",
        brotli: true,
    },
    {
        name: "extractEmails",
        path: "dist/index.js",
        import: "{ extractEmails }",
        limit: "1.23 kB",
        brotli: true,
    },
    {
        name: "countSyllables",
        path: "dist/index.js",
        import: "{ countSyllables }",
        limit: "31.95 kB",
        brotli: true,
    },
    {
        name: "detectLanguage",
        path: "dist/index.js",
        import: "{ detectLanguage }",
        limit: "352.14 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "474.29 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
