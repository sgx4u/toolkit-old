/** @type {import("size-limit").SizeLimitConfig} */
const sizeLimitConfig = [
    {
        name: "capitalize",
        path: "dist/index.js",
        import: "{ capitalize }",
        limit: "1.5 kB",
        brotli: true,
    },
    {
        name: "truncate",
        path: "dist/index.js",
        import: "{ truncate }",
        limit: "1.76 kB",
        brotli: true,
    },
    {
        name: "slugify",
        path: "dist/index.js",
        import: "{ slugify }",
        limit: "1.87 kB",
        brotli: true,
    },
    {
        name: "extractEmails",
        path: "dist/index.js",
        import: "{ extractEmails }",
        limit: "2.04 kB",
        brotli: true,
    },
    {
        name: "countSyllables",
        path: "dist/index.js",
        import: "{ countSyllables }",
        limit: "32.74 kB",
        brotli: true,
    },
    {
        name: "detectLanguage",
        path: "dist/index.js",
        import: "{ detectLanguage }",
        limit: "352.74 kB",
        brotli: true,
    },
    {
        name: "root",
        path: "dist/index.js",
        limit: "466.76 kB",
        brotli: true,
    },
];

export default sizeLimitConfig;
